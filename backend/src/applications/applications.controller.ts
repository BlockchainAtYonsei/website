import { Body, ConflictException, Controller, ForbiddenException, Get, Header, Headers, HttpException,
  Post, ServiceUnavailableException, UnprocessableEntityException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { randomBytes } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { PrismaService } from "../prisma/prisma.service";

const start = Date.parse("2026-12-29T00:00:00+09:00");
const end = Date.parse("2027-01-14T00:00:00+09:00");
export function intake(now = Date.now()) {
  if (now < start) return { open: false, message: "12월 29일부터 지원서를 제출할 수 있습니다." };
  if (now >= end) return { open: false, message: "19기 지원서 접수가 마감되었습니다." };
  return { open: true };
}

const reject = (): never => {
  throw new UnprocessableEntityException("지원서의 필수 문항과 입력 형식을 확인해 주세요.");
};
const record = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);

// Keep only fields in the 19기 form. Never pass an arbitrary client object to Prisma.
export function parseSubmission(payload: unknown) {
  if (!record(payload) || typeof payload.id !== "string" ||
      !/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/.test(payload.id) ||
      !record(payload.application) || Buffer.byteLength(JSON.stringify(payload)) > 65536) return reject();
  const a = payload.application;
  const str = (k: string, max: number, required = false): string => {
    const value = a[k] ?? "";
    if (typeof value !== "string" || value.length > max || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value) || (required && !value.trim())) return reject();
    return value.trim();
  };
  const first = str("first", 14, true);
  const terms = str("terms", 8, true);
  const phone = str("phone", 26, true);
  const name = str("name", 80, true);
  const affiliation = str("affiliation",160);
  const email = str("email",180,true).toLowerCase();
  const links = str("links",1500);
  if (!["Engineering","Research"].includes(first) || !["yes","discuss"].includes(terms) ||
      /[\r\n]/.test(name+affiliation) || !/^\+?[0-9 ()-]+$/.test(phone) ||
      !/^\d{8,15}$/.test(phone.replace(/\D/g,"")) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      a.consent !== true || a.thursday !== true || !(a.sat === true || a.sun === true)) return reject();
  for (const s of links.split(/\n/).map(v => v.trim()).filter(Boolean)) {
    if (!URL.canParse(s) || /\s/.test(s)) return reject();
    const u = new URL(s);
    if (u.username || u.password || !["https:","http:"].includes(u.protocol)) return reject();
  }
  return {
    id: payload.id,
    answers: {
      name, affiliation, email, phone, first, second: a.second === true,
      motivation: str("motivation",3500,true), experience: str("experience",3500,true),
      teamPlan: str("teamPlan",3500,true), secondReason: a.second === true ? str("secondReason",3500) : "",
      interest: str("interest",3500,true), links, thursday: true, terms, sat: a.sat === true,
      sun: a.sun === true, availability: str("availability",300), consent: true,
    },
  };
}

@Controller("applications")
export class ApplicationsController {
  constructor(private readonly prisma: PrismaService, private readonly config: ConfigService) {}

  private readonly limits = new Map<string, { end: number; requests: number }>();

  @Get()
  @Header("Cache-Control","private, no-store")
  status() { return intake(); }

  @Post()
  @Header("Cache-Control","private, no-store")
  async receive(@Headers("origin") origin: string, @Headers("x-real-ip") ip: string, @Body() body: unknown) {
    const state = intake();
    if (!state.open || !this.config.getOrThrow<string[]>("CORS_ORIGIN").includes(origin)) {
      throw new ForbiddenException(state.message ?? "공식 지원서 페이지에서 제출해 주세요.");
    }
    const now = Date.now();
    for (const [key,v] of this.limits) if (v.end <= now) this.limits.delete(key);
    const key = ip || "proxy";
    const bucket = this.limits.get(key) ?? {end: now+60000,requests: 0};
    this.limits.set(key,bucket);
    if (++bucket.requests > 100) throw new HttpException("잠시 후 다시 시도해 주세요.",429);

    const {id,answers} = parseSubmission(body);
    const receipt = "BAY19-" + randomBytes(6).toString("hex").toUpperCase();
    try {
      const result = await this.prisma.application19.createMany({
        data: [{ id, receipt, consentVersion:"19.1", answers }], skipDuplicates: true,
      });
      const stored = await this.prisma.application19.findUniqueOrThrow({
        where: {id}, select: {receipt:true, receivedAt:true, answers:result.count === 0},
      });
      if (!result.count && !isDeepStrictEqual(stored.answers,answers)) {
        throw new ConflictException("이미 접수된 지원서입니다. 수정은 BAY 운영진에게 문의해 주세요.");
      }
      return {receipt: stored.receipt, receivedAt: stored.receivedAt};
    } catch (error) {
      if (error instanceof ConflictException) throw error;
      throw new ServiceUnavailableException("접수 내역을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
    }
  }
}
