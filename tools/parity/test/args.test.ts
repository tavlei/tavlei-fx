import { describe, expect, it } from "vitest";
import { parseArgs } from "../src/args";

describe("parseArgs", () => {
  it("keeps both dirs without --out", () => {
    expect(parseArgs(["web", "unity"])).toEqual({ dirs: ["web", "unity"], out: undefined });
  });
  it("handles --out after the dirs", () => {
    expect(parseArgs(["web", "unity", "--out", "r.json"])).toEqual({ dirs: ["web", "unity"], out: "r.json" });
  });
  it("handles --out before the dirs", () => {
    expect(parseArgs(["--out", "r.json", "web", "unity"])).toEqual({ dirs: ["web", "unity"], out: "r.json" });
  });
});
