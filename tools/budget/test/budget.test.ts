import { describe, expect, it } from "vitest";
import { checkVariant, budgets } from "../src/budget";

describe("budget", () => {
  it("budget flags a variant over its tier", () => {
    const over = checkVariant("a/b/toon/fire", "mobile", { peakParticles: 301, drawCalls: 7, overdraw: 1 });
    expect(over.over).toEqual(["peakParticles 301 > 300", "drawCalls 7 > 6"]);
  });
  it("a variant within its tier is ok (negative control)", () => {
    expect(checkVariant("a/b/toon/fire", "pc", { peakParticles: 300, drawCalls: 7, overdraw: 1 }).over).toEqual([]);
  });
  it("budgets are labelled guess and a tier without a budget is noted", () => {
    expect(budgets.status).toBe("guess");
    expect(checkVariant("a", "handheld", { peakParticles: 1, drawCalls: 1, overdraw: 1 }).note).toContain("handheld");
  });
});
