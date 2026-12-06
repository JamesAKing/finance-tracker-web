import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { BankAccount } from "../api/generated/index.ts";
import { AddBankAccountDialog } from "./AddBankAccountDialog.tsx";
import { BankAccountsTable } from "./BankAccountsTable.tsx";
import { EditBankAccountDialog } from "./EditBankAccountDialog.tsx";
import {
  type BankAccountFilter,
  bankAccountsQueryOptions,
  useArchiveBankAccount,
  useRestoreBankAccount,
} from "./queries.ts";
import { StatusFilter } from "./StatusFilter.tsx";
import "../ui/record-table.css";

const EMPTY_MESSAGES: Record<BankAccountFilter, { title: string; body: string }> = {
  active: { title: "No active bank accounts", body: "Add a bank account to get started." },
  all: { title: "No bank accounts yet", body: "Add a bank account to get started." },
  archived: { title: "No archived bank accounts", body: "Bank accounts you archive show here." },
};

export function BankAccountsPage({ filter }: { filter: BankAccountFilter }) {
  const bankAccounts = useQuery(bankAccountsQueryOptions(filter));
  const archive = useArchiveBankAccount();
  const restore = useRestoreBankAccount();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<BankAccount>();

  const hasBankAccounts = (bankAccounts.data?.length ?? 0) > 0;
  const emptyStateOffersAdd = filter !== "archived";
  const showHeaderAdd = bankAccounts.isSuccess && (hasBankAccounts || !emptyStateOffersAdd);
  const actionFailed = archive.isError || restore.isError;

  return (
    <main className="page">
      <div className="page-header">
        <h1>Bank accounts</h1>
        {showHeaderAdd && (
          <button type="button" className="button button-primary" onClick={() => setAdding(true)}>
            Add bank account
          </button>
        )}
      </div>

      <StatusFilter value={filter} />

      {actionFailed && (
        <p className="alert" role="alert">
          We couldn't update the bank account. Try again.
        </p>
      )}

      {bankAccounts.isPending && (
        <p className="card state" role="status">
          Loading bank accounts…
        </p>
      )}

      {bankAccounts.isError && (
        <section className="card state" role="alert">
          <h2>We couldn't load your bank accounts</h2>
          <p>Check your connection and try again.</p>
          <button type="button" className="button" onClick={() => void bankAccounts.refetch()}>
            Try again
          </button>
        </section>
      )}

      {bankAccounts.isSuccess && !hasBankAccounts && (
        <section className="card state">
          <h2>{EMPTY_MESSAGES[filter].title}</h2>
          <p>{EMPTY_MESSAGES[filter].body}</p>
          {emptyStateOffersAdd && (
            <button type="button" className="button button-primary" onClick={() => setAdding(true)}>
              Add bank account
            </button>
          )}
        </section>
      )}

      {bankAccounts.isSuccess && hasBankAccounts && (
        <BankAccountsTable
          bankAccounts={bankAccounts.data}
          onEdit={setEditing}
          onArchive={(bankAccount) => archive.mutate(bankAccount.id)}
          onRestore={(bankAccount) => restore.mutate(bankAccount.id)}
        />
      )}

      <AddBankAccountDialog open={adding} onClose={() => setAdding(false)} />
      <EditBankAccountDialog bankAccount={editing} onClose={() => setEditing(undefined)} />
    </main>
  );
}
