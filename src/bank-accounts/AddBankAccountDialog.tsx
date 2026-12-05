import { type FormEvent, useState } from "react";
import { Dialog } from "../ui/Dialog.tsx";
import { BankAccountFields } from "./BankAccountFields.tsx";
import { useCreateBankAccount } from "./queries.ts";
import { validateBankAccountName } from "./validate-name.ts";

type AddBankAccountDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function AddBankAccountDialog({ open, onClose }: AddBankAccountDialogProps) {
  return (
    <Dialog open={open} title="Add bank account" onClose={onClose}>
      <AddBankAccountForm onDone={onClose} />
    </Dialog>
  );
}

function AddBankAccountForm({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string>();
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const createBankAccount = useCreateBankAccount();

  function submit(event: FormEvent) {
    event.preventDefault();
    const error = validateBankAccountName(name);
    setNameError(error);
    if (error) return;

    createBankAccount.mutate({ name: name.trim(), idempotencyKey }, { onSuccess: onDone });
  }

  return (
    <form className="form" noValidate onSubmit={submit}>
      <BankAccountFields name={name} onNameChange={setName} nameError={nameError} />
      {createBankAccount.isError && (
        <p className="alert" role="alert">
          We couldn't add the bank account. Try again.
        </p>
      )}
      <div className="form-actions">
        <button type="button" className="button button-ghost" onClick={onDone}>
          Cancel
        </button>
        <button
          type="submit"
          className="button button-primary"
          disabled={createBankAccount.isPending}
        >
          {createBankAccount.isPending ? "Adding…" : "Add"}
        </button>
      </div>
    </form>
  );
}
