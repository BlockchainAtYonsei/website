import { describe, expect, it } from "vitest";
import { intake, parseSubmission } from "./applications.controller";

const sample = {
  id: "11111111-2222-4333-8444-555555555555",
  application: {
    name: "테스트", email: "Test@example.org", phone: "010-0000-0000",
    first: "Research", second: false, secondReason: "ignored",
    motivation: "A", experience: "B", teamPlan: "C", interest: "D",
    thursday: true, terms: "discuss", sun: true, consent: true,
  },
};

describe("BAY 19", () => {
  it("enforces the full application period in Seoul", () => {
    expect(intake(Date.parse("2026-12-28T14:59:59.999Z")).open).toBe(false);
    expect(intake(Date.parse("2026-12-28T15:00:00Z")).open).toBe(true);
    expect(intake(Date.parse("2027-01-13T14:59:59.999Z")).open).toBe(true);
    expect(intake(Date.parse("2027-01-13T15:00:00Z")).open).toBe(false);
  });
  it("keeps only form fields and omits the unselected team's answer", () => {
    const { answers } = parseSubmission({
      ...sample, application: { ...sample.application, reviewer: "x" },
    });
    expect(answers).not.toHaveProperty("reviewer");
    expect(answers.secondReason).toBe("");
    expect(answers.email).toBe("test@example.org");
  });
  it("accepts a second choice without an optional explanation", () => {
    const payload = { ...sample, application: { ...sample.application, second: true, secondReason: "" } };
    expect(parseSubmission(payload).answers.second).toBe(true);
  });
  it.each([
    { consent: false }, { consent: "true" }, { sun: false }, { thursday: false },
    { first: "Other" }, { terms: "" }, { experience: "   " },
    { links: "invalid" }, { interest: "a".repeat(3501) },
  ])("rejects invalid or incomplete applications %#", (overrides) => {
    expect(() => parseSubmission({ ...sample, application: { ...sample.application, ...overrides } })).toThrow();
  });
});
