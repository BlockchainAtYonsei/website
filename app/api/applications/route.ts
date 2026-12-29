import type { NextRequest } from "next/server";

const api = process.env.API_URL ?? "http://localhost:4000";
const maxBytes = 65536;
const windows = new Map<string, { end: number; count: number }>();

function json(data: object, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

function allowed(ip: string) {
  const now = Date.now();
  for (const [key, bucket] of windows) if (bucket.end <= now) windows.delete(key);
  const bucket = windows.get(ip) ?? { count: 0, end: now + 60000 };
  windows.set(ip, bucket);
  return ++bucket.count <= 12;
}

async function forward(body?: string, origin?: string) {
  const isPost = body !== undefined;
  try {
    const res = await fetch(api + "/v1/applications", {
      method: isPost ? "POST" : "GET",
      cache: "no-store",
      redirect: "error",
      headers: isPost ? { "Content-Type": "application/json", Origin: origin! } : {},
      body,
      signal: AbortSignal.timeout(14000),
    });
    const data = await res.json();
    if (res.ok && !isPost && typeof data.open === "boolean") {
      return json({ open: data.open, message: data.message });
    }
    if (res.ok && isPost && typeof data.receipt === "string" && data.receivedAt) {
      return json({ receipt: data.receipt, receivedAt: data.receivedAt }, 201);
    }
    if (isPost && [400,403,409,413,422,429].includes(res.status) && typeof data.message === "string") {
      return json({ message: data.message }, res.status);
    }
  } catch {
    // Do not log the request body or include upstream errors in the response.
  }
  return json({ open: false, message: "접수 서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요." }, 503);
}

export async function GET() {
  return forward();
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || !["https://blockchainatyonsei.com","https://www.blockchainatyonsei.com",process.env.APP_TEST_ORIGIN].includes(origin)
    || new URL(origin).host !== request.headers.get("host")) {
    return json({ message: "공식 지원서 페이지에서 다시 시도해 주세요." }, 403);
  }
  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "local";
  if (!allowed(ip)) return json({ message: "잠시 후 다시 시도해 주세요." }, 429);
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") ?? "")) {
    return json({ message: "요청 형식을 확인해 주세요." }, 415);
  }
  const tooBig = () => json({ message: "제출 용량을 초과했어요." }, 413);
  if (Number(request.headers.get("content-length")) > maxBytes) return tooBig();
  if (!request.body) return json({ message: "지원서가 비어 있어요." }, 400);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) { await reader.cancel(); return tooBig(); }
    chunks.push(value);
  }
  return forward(Buffer.concat(chunks).toString("utf8"), origin);
}
