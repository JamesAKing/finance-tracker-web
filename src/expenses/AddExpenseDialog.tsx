import { useQuery } from "@tanstack/react-query";
import { type FormEvent, type ReactNode, useId, useState } from "react";
import type { ExpenseType } from "../api/generated/index.ts";
import { bankAccountsQueryOptions } from "../bank-accounts/queries.ts";
import { categoriesQueryOptions } from "../categories/queries.ts";
import { Dialog } from "../ui/Dialog.tsx";
import { NameField } from "../ui/NameField.tsx";
import { AmountField } from "./AmountField.tsx";
import {
  checkExpenseForm,
  EMPTY_EXPENSE_FORM,
  type ExpenseForm,
  type ExpenseFormErrors,
  type IntervalUnit,
} from "./expense-form.ts";
import { ExpenseRefused, useCreateExpense } from "./queries.ts";
import "../ui/record-table.css";
import "./add-expense.css";

type AddExpenseDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function AddExpenseDialog({ open, onClose }: AddExpenseDialogProps) {
  return (
    <Dialog open={open} title="Add expense" onClose={onClose}>
      <AddExpenseForm onDone={onClose} />
    </Dialog>
  );
}

const TYPE_OPTIONS: { value: ExpenseType; label: string }[] = [
  { value: "recurring", label: "Regular" },
  { value: "ad_hoc", label: "One-off" },
];

const UNIT_OPTIONS: { value: IntervalUnit; label: string }[] = [
  { value: "week", label: "week(s)" },
  { value: "month", label: "month(s)" },
  { value: "year", label: "year(s)" },
];

type FieldProps = {
  label: string;
  error: string | undefined;
  hint?: string;
  children: (props: { id: string; describedBy: string | undefined }) => ReactNode;
};

function Field({ label, error, hint, children }: FieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({ id, describedBy })}
      {hint && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

type DateFieldProps = {
  label: string;
  value: string;
  error: string | undefined;
  hint?: string;
  onChange: (value: string) => void;
};

function DateField({ label, value, error, hint, onChange }: DateFieldProps) {
  return (
    <Field label={label} error={error} {...(hint ? { hint } : {})}>
      {({ id, describedBy }) => (
        <input
          id={id}
          type="date"
          value={value}
          aria-invalid={error !== undefined}
          aria-describedby={describedBy}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </Field>
  );
}

type Option = { id: string; name: string };

type ChoiceFieldProps = {
  label: string;
  value: string;
  error: string | undefined;
  options: Option[] | undefined;
  placeholder: string;
  onChange: (value: string) => void;
};

function ChoiceField({ label, value, error, options, placeholder, onChange }: ChoiceFieldProps) {
  return (
    <Field label={label} error={error}>
      {({ id, describedBy }) => (
        <select
          id={id}
          value={value}
          aria-invalid={error !== undefined}
          aria-describedby={describedBy}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">{options ? placeholder : "Loading…"}</option>
          {options?.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

function AddExpenseForm({ onDone }: { onDone: () => void }) {
  const [form, setForm] = useState<ExpenseForm>(EMPTY_EXPENSE_FORM);
  const [errors, setErrors] = useState<ExpenseFormErrors>({});
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const bankAccounts = useQuery(bankAccountsQueryOptions("active"));
  const categories = useQuery(categoriesQueryOptions("active"));
  const createExpense = useCreateExpense();

  const recurring = form.type === "recurring";
  const set =
    <Key extends keyof ExpenseForm>(key: Key) =>
    (value: ExpenseForm[Key]) => {
      setForm((current) => ({ ...current, [key]: value }));
      setErrors(({ [key]: _changed, ...rest }) => rest);
    };

  function submit(event: FormEvent) {
    event.preventDefault();
    const { errors: found, input } = checkExpenseForm(form);
    setErrors(found);
    if (!input) return;

    createExpense.mutate({ expenseInput: input, idempotencyKey }, { onSuccess: onDone });
  }

  const saveError =
    createExpense.error instanceof ExpenseRefused
      ? createExpense.error.message
      : "We couldn't add the expense. Try again.";

  return (
    <form className="form" noValidate onSubmit={submit}>
      <fieldset className="type-switch segmented">
        <legend className="visually-hidden">Type</legend>
        {TYPE_OPTIONS.map((option) => (
          <label
            key={option.value}
            className="segmented-option"
            data-selected={form.type === option.value}
          >
            <input
              type="radio"
              name="type"
              value={option.value}
              checked={form.type === option.value}
              onChange={() => set("type")(option.value)}
            />
            {option.label}
          </label>
        ))}
      </fieldset>

      <NameField name={form.name} onNameChange={set("name")} nameError={errors.name} />

      <AmountField
        label="Amount"
        value={form.amount}
        onChange={set("amount")}
        error={errors.amount}
      />

      {recurring && (
        <Field label="Every" error={errors.frequencyCount}>
          {({ id, describedBy }) => (
            <div className="frequency-inputs">
              <input
                id={id}
                inputMode="numeric"
                value={form.frequencyCount}
                aria-invalid={errors.frequencyCount !== undefined}
                aria-describedby={describedBy}
                onChange={(event) => set("frequencyCount")(event.target.value)}
              />
              <select
                aria-label="Unit"
                value={form.frequencyUnit}
                onChange={(event) => set("frequencyUnit")(event.target.value as IntervalUnit)}
              >
                {UNIT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </Field>
      )}

      <DateField
        label={recurring ? "Next due date" : "Due date"}
        value={form.nextDueDate}
        error={errors.nextDueDate}
        onChange={set("nextDueDate")}
      />

      {recurring && (
        <div className="field-row">
          <DateField
            label="Start date (optional)"
            hint="Leave blank to start on the next due date"
            value={form.startDate}
            error={errors.startDate}
            onChange={set("startDate")}
          />
          <DateField
            label="End date (optional)"
            value={form.endDate}
            error={errors.endDate}
            onChange={set("endDate")}
          />
        </div>
      )}

      <ChoiceField
        label="Bank account"
        placeholder="Choose a bank account"
        value={form.bankAccountId}
        error={errors.bankAccountId}
        options={bankAccounts.data}
        onChange={set("bankAccountId")}
      />

      <ChoiceField
        label="Category"
        placeholder="Choose a category"
        value={form.categoryId}
        error={errors.categoryId}
        options={categories.data}
        onChange={set("categoryId")}
      />

      {createExpense.isError && (
        <p className="alert" role="alert">
          {saveError}
        </p>
      )}

      <div className="form-actions">
        <button type="button" className="button button-ghost" onClick={onDone}>
          Cancel
        </button>
        <button type="submit" className="button button-primary" disabled={createExpense.isPending}>
          {createExpense.isPending ? "Adding…" : "Add"}
        </button>
      </div>
    </form>
  );
}
