import { type ExpenseInput, type ExpenseType, parseDate } from "../api/generated/index.ts";
import { validateName } from "../ui/validate-name.ts";
import { parseAmount } from "./parse-amount.ts";

export type IntervalUnit = "week" | "month" | "year";

export type ExpenseForm = {
  type: ExpenseType;
  name: string;
  amount: string;
  frequencyCount: string;
  frequencyUnit: IntervalUnit;
  nextDueDate: string;
  startDate: string;
  endDate: string;
  bankAccountId: string;
  categoryId: string;
};

export type ExpenseFormErrors = Partial<Record<keyof ExpenseForm, string>>;

export const EMPTY_EXPENSE_FORM: ExpenseForm = {
  type: "recurring",
  name: "",
  amount: "",
  frequencyCount: "1",
  frequencyUnit: "month",
  nextDueDate: "",
  startDate: "",
  endDate: "",
  bankAccountId: "",
  categoryId: "",
};

const MAX_INTERVAL = 32767;

function parseCount(text: string) {
  const count = Number(text);
  return Number.isInteger(count) && count >= 1 && count <= MAX_INTERVAL ? count : undefined;
}

function dateErrors(form: ExpenseForm, recurring: boolean): ExpenseFormErrors {
  const errors: ExpenseFormErrors = {};
  if (!form.nextDueDate) {
    errors.nextDueDate = recurring ? "Enter the next due date" : "Enter the due date";
    return errors;
  }
  if (!recurring) return errors;

  if (form.startDate && form.startDate > form.nextDueDate) {
    errors.startDate = "Start date must be on or before the next due date";
  }
  const start = form.startDate || form.nextDueDate;
  if (form.endDate && form.endDate < start) {
    errors.endDate = "End date must be on or after the start date";
  }
  return errors;
}

export function checkExpenseForm(form: ExpenseForm): {
  errors: ExpenseFormErrors;
  input?: ExpenseInput;
} {
  const recurring = form.type === "recurring";
  const amountMinor = parseAmount(form.amount);
  const count = parseCount(form.frequencyCount);

  const errors: ExpenseFormErrors = { ...dateErrors(form, recurring) };
  const nameError = validateName(form.name);
  if (nameError) errors.name = nameError;
  if (amountMinor === undefined) errors.amount = "Enter an amount, like 9.50";
  else if (amountMinor === 0) errors.amount = "Amount must be more than £0.00";
  if (recurring && count === undefined) errors.frequencyCount = "Enter a whole number of 1 or more";
  if (!form.bankAccountId) errors.bankAccountId = "Choose a bank account";
  if (!form.categoryId) errors.categoryId = "Choose a category";

  if (Object.keys(errors).length > 0 || amountMinor === undefined) return { errors };

  const input: ExpenseInput = {
    type: form.type,
    name: form.name.trim(),
    amountMinor,
    nextDueDate: parseDate(form.nextDueDate),
    bankAccountId: form.bankAccountId,
    categoryId: form.categoryId,
  };
  if (recurring && count !== undefined) input.frequency = { count, unit: form.frequencyUnit };
  if (recurring && form.startDate) input.startDate = parseDate(form.startDate);
  if (recurring && form.endDate) input.endDate = parseDate(form.endDate);

  return { errors, input };
}
