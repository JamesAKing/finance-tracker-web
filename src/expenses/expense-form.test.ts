import { describe, expect, it } from "vitest";
import { checkExpenseForm, EMPTY_EXPENSE_FORM, type ExpenseForm } from "./expense-form.ts";

const rent: ExpenseForm = {
  ...EMPTY_EXPENSE_FORM,
  name: "Rent",
  amount: "950",
  nextDueDate: "2027-01-01",
  bankAccountId: "account-1",
  categoryId: "category-1",
};

const sent = (form: ExpenseForm) => {
  const { input } = checkExpenseForm(form);
  return input && { ...input, nextDueDate: String(input.nextDueDate.getDate()) };
};

describe("checkExpenseForm", () => {
  it("builds the request with only what the user filled in", () => {
    expect(sent(rent)).toEqual({
      type: "recurring",
      name: "Rent",
      amountMinor: 95_000,
      frequency: { count: 1, unit: "month" },
      nextDueDate: "1",
      bankAccountId: "account-1",
      categoryId: "category-1",
    });
  });

  it("sends no frequency, start or end date for a one-off", () => {
    const input = checkExpenseForm({ ...rent, type: "ad_hoc", startDate: "2026-12-01" }).input;

    expect(input?.frequency).toBeUndefined();
    expect(input?.startDate).toBeUndefined();
  });

  it("asks for every required field", () => {
    const { errors, input } = checkExpenseForm(EMPTY_EXPENSE_FORM);

    expect(input).toBeUndefined();
    expect(errors).toEqual({
      name: "Enter a name",
      amount: "Enter an amount, like 9.50",
      nextDueDate: "Enter the next due date",
      bankAccountId: "Choose a bank account",
      categoryId: "Choose a category",
    });
  });

  it("refuses an amount of 0 and a frequency below 1", () => {
    const { errors } = checkExpenseForm({ ...rent, amount: "0.00", frequencyCount: "0" });

    expect(errors.amount).toBe("Amount must be more than £0.00");
    expect(errors.frequencyCount).toBe("Enter a whole number of 1 or more");
  });

  it("checks the start and end dates", () => {
    const { errors } = checkExpenseForm({
      ...rent,
      startDate: "2027-01-02",
      endDate: "2026-12-31",
    });

    expect(errors.startDate).toBe("Start date must be on or before the next due date");
    expect(errors.endDate).toBe("End date must be on or after the start date");
  });

  it("allows an end date before the next due date when the start is earlier", () => {
    const { errors } = checkExpenseForm({
      ...rent,
      startDate: "2026-12-01",
      endDate: "2026-12-15",
    });

    expect(errors).toEqual({});
  });
});
