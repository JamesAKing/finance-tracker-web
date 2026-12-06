import { describe, expect, it } from "vitest";
import { parseAmount } from "./parse-amount.ts";

describe("parseAmount", () => {
  it("reads pounds and pence as whole pence", () => {
    expect(parseAmount("9.5")).toBe(950);
    expect(parseAmount("9.50")).toBe(950);
    expect(parseAmount("9")).toBe(900);
    expect(parseAmount("0.07")).toBe(7);
  });

  it("ignores £, commas and spaces", () => {
    expect(parseAmount(" £1,200.00 ")).toBe(120_000);
  });

  it("refuses anything else", () => {
    for (const text of ["", "abc", "9.999", "-5", "1.2.3", "."]) {
      expect(parseAmount(text)).toBeUndefined();
    }
  });
});
