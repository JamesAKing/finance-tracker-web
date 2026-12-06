import type { ExpenseSummary } from "../api/generated/index.ts";
import { Dialog } from "../ui/Dialog.tsx";
import { useArchiveExpense } from "./queries.ts";

type ArchiveExpenseDialogProps = {
  expense: ExpenseSummary | undefined;
  onClose: () => void;
};

export function ArchiveExpenseDialog({ expense, onClose }: ArchiveExpenseDialogProps) {
  return (
    <Dialog
      open={expense !== undefined}
      title={`Archive ${expense?.name ?? ""}?`}
      onClose={onClose}
    >
      {expense && <ConfirmArchive expense={expense} onDone={onClose} />}
    </Dialog>
  );
}

function ConfirmArchive({ expense, onDone }: { expense: ExpenseSummary; onDone: () => void }) {
  const archive = useArchiveExpense();

  return (
    <div className="form">
      <p>
        It will be removed from every total, past months too. You can't undo this. It will still
        show under Archived on All costs.
      </p>
      {archive.isError && (
        <p className="alert" role="alert">
          We couldn't archive the expense. Try again.
        </p>
      )}
      <div className="form-actions">
        <button type="button" className="button button-ghost" onClick={onDone}>
          Cancel
        </button>
        <button
          type="button"
          className="button button-danger"
          disabled={archive.isPending}
          onClick={() => archive.mutate(expense.id, { onSuccess: onDone })}
        >
          {archive.isPending ? "Archiving…" : "Archive"}
        </button>
      </div>
    </div>
  );
}
