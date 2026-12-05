import { describe, expect, it } from "vitest";
import { MAX_NAME_LENGTH, validateName } from "./validate-name.ts";

describe("validateName", () => {
  it("accepts a normal name", () => {
    expect(validateName("Joint account")).toBeUndefined();
  });

  it("rejects an empty name or one that is only spaces", () => {
    expect(validateName("")).toBe("Enter a name");
    expect(validateName("   ")).toBe("Enter a name");
  });

  it("allows the maximum length and rejects anything longer", () => {
    expect(validateName("a".repeat(MAX_NAME_LENGTH))).toBeUndefined();
    expect(validateName("a".repeat(MAX_NAME_LENGTH + 1))).toBe("Use 100 characters or fewer");
  });
});
