import { useId } from "react";
import { MAX_NAME_LENGTH } from "./validate-name.ts";

type BankAccountFieldsProps = {
  name: string;
  onNameChange: (name: string) => void;
  nameError: string | undefined;
};

export function BankAccountFields({ name, onNameChange, nameError }: BankAccountFieldsProps) {
  const nameId = useId();
  const errorId = `${nameId}-error`;

  return (
    <div className="field">
      <label htmlFor={nameId}>Name</label>
      <input
        id={nameId}
        name="name"
        value={name}
        maxLength={MAX_NAME_LENGTH}
        autoComplete="off"
        autoFocus
        aria-invalid={nameError !== undefined}
        aria-describedby={nameError ? errorId : undefined}
        onChange={(event) => onNameChange(event.target.value)}
      />
      {nameError && (
        <p id={errorId} className="field-error">
          {nameError}
        </p>
      )}
    </div>
  );
}
