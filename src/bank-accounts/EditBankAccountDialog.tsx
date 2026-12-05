import { type FormEvent, useState } from "react";
import type { BankAccount } from "../api/generated/index.ts";
import { Dialog } from "../ui/Dialog.tsx";
import { BankAccountFields } from "./BankAccountFields.tsx";
import { useRenameBankAccount } from "./queries.ts";
import { validateBankAccountName } from "./validate-name.ts";

type EditBankAccountDialogProps = {
  bankAccount: BankAccount | undefined;
  onClose: () => void;
};

export function EditBankAccountDialog({ bankAccount, onClose }: EditBankAccountDialogProps) {
  return (
    <Dialog open={bankAccount !== undefined} title="Edit bank account" onClose={onClose}>
      {bankAccount && (
        <EditBankAccountForm key={bankAccount.id} bankAccount={bankAccount} onDone={onClose} />
      )}
    </Dialog>
  );
}

function EditBankAccountForm({
  bankAccount,
  onDone,
}: {
  bankAccount: BankAccount;
  onDone: () => void;
}) {
  const [name, setName] = useState(bankAccount.name);
  const [nameError, setNameError] = useState<string>();
  const renameBankAccount = useRenameBankAccount();

  function submit(event: FormEvent) {
    event.preventDefault();
    const error = validateBankAccountName(name);
    setNameError(error);
    if (error) return;

    renameBankAccount.mutate({ id: bankAccount.id, name: name.trim() }, { onSuccess: onDone });
  }

  return (
    <form className="form" noValidate onSubmit={submit}>
      <BankAccountFields name={name} onNameChange={setName} nameError={nameError} />
      {renameBankAccount.isError && (
        <p className="alert" role="alert">
          We couldn't save the bank account. Try again.
        </p>
      )}
      <div className="form-actions">
        <button type="button" className="button button-ghost" onClick={onDone}>
          Cancel
        </button>
        <button
          type="submit"
          className="button button-primary"
          disabled={renameBankAccount.isPending}
        >
          {renameBankAccount.isPending ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}
