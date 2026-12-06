import { useId } from "react";
import { formatPence } from "./format.ts";
import { parseAmount } from "./parse-amount.ts";

type AmountFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error: string | undefined;
};

export function AmountField({ label, value, onChange, error }: AmountFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  function showTwoDecimalPlaces() {
    const pence = parseAmount(value);
    if (pence !== undefined) onChange(formatPence(pence));
  }

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="amount-input">
        <span aria-hidden="true">£</span>
        <input
          id={id}
          name="amount"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          aria-invalid={error !== undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => onChange(event.target.value)}
          onBlur={showTwoDecimalPlaces}
        />
      </div>
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
