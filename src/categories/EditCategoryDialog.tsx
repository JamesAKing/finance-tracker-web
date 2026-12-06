import { type FormEvent, useState } from "react";
import type { Category } from "../api/generated/index.ts";
import { Dialog } from "../ui/Dialog.tsx";
import { NameField } from "../ui/NameField.tsx";
import { validateName } from "../ui/validate-name.ts";
import { useRenameCategory } from "./queries.ts";

type EditCategoryDialogProps = {
  category: Category | undefined;
  onClose: () => void;
};

export function EditCategoryDialog({ category, onClose }: EditCategoryDialogProps) {
  return (
    <Dialog open={category !== undefined} title="Edit category" onClose={onClose}>
      {category && <EditCategoryForm key={category.id} category={category} onDone={onClose} />}
    </Dialog>
  );
}

function EditCategoryForm({ category, onDone }: { category: Category; onDone: () => void }) {
  const [name, setName] = useState(category.name);
  const [nameError, setNameError] = useState<string>();
  const renameCategory = useRenameCategory();

  function submit(event: FormEvent) {
    event.preventDefault();
    const error = validateName(name);
    setNameError(error);
    if (error) return;

    renameCategory.mutate({ id: category.id, name: name.trim() }, { onSuccess: onDone });
  }

  return (
    <form className="form" noValidate onSubmit={submit}>
      <NameField name={name} onNameChange={setName} nameError={nameError} />
      {renameCategory.isError && (
        <p className="alert" role="alert">
          We couldn't save the category. Try again.
        </p>
      )}
      <div className="form-actions">
        <button type="button" className="button button-ghost" onClick={onDone}>
          Cancel
        </button>
        <button type="submit" className="button button-primary" disabled={renameCategory.isPending}>
          {renameCategory.isPending ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}
