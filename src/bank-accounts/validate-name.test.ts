import { describe, expect, it } from "vitest";
import { MAX_NAME_LENGTH, validateBankAccountName } from "./validate-name.ts";

describe("validateBankAccountName", () => {
  it("accepts a normal name", () => {
    expect(validateBankAccountName("Joint account")).toBeUndefined();
  });

  it("rejects an empty name or one that is only spaces", () => {
    expect(validateBankAccountName("")).toBe("Enter a name");
    expect(validateBankAccountName("   ")).toBe("Enter a name");
  });

  it("allows the maximum length and rejects anything longer", () => {
    expect(validateBankAccountName("a".repeat(MAX_NAME_LENGTH))).toBeUndefined();
    expect(validateBankAccountName("a".repeat(MAX_NAME_LENGTH + 1))).toBe(
      "Use 100 characters or fewer",
    );
  });
});
