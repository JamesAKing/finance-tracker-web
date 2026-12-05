import { type FormEvent, useState } from "react";
import { Dialog } from "../ui/Dialog.tsx";
import { NameField } from "../ui/NameField.tsx";
import { validateName } from "../ui/validate-name.ts";
import { useCreateCategory } from "./queries.ts";

type AddCategoryDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function AddCategoryDialog({ open, onClose }: AddCategoryDialogProps) {
  return (
    <Dialog open={open} title="Add category" onClose={onClose}>
      <AddCategoryForm onDone={onClose} />
    </Dialog>
  );
}

function AddCategoryForm({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string>();
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const createCategory = useCreateCategory();

  function submit(event: FormEvent) {
    event.preventDefault();
    const error = validateName(name);
    setNameError(error);
    if (error) return;

    createCategory.mutate({ name: name.trim(), idempotencyKey }, { onSuccess: onDone });
  }

  return (
    <form className="form" noValidate onSubmit={submit}>
      <NameField name={name} onNameChange={setName} nameError={nameError} />
      {createCategory.isError && (
        <p className="alert" role="alert">
          We couldn't add the category. Try again.
        </p>
      )}
      <div className="form-actions">
        <button type="button" className="button button-ghost" onClick={onDone}>
          Cancel
        </button>
        <button type="submit" className="button button-primary" disabled={createCategory.isPending}>
          {createCategory.isPending ? "Adding…" : "Add"}
        </button>
      </div>
    </form>
  );
}
