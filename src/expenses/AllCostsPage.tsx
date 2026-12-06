import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { ExpenseSummary } from "../api/generated/index.ts";
import { AddExpenseDialog } from "./AddExpenseDialog.tsx";
import { AllCostsFilter } from "./AllCostsFilter.tsx";
import { AllCostsTable } from "./AllCostsTable.tsx";
import { ArchiveExpenseDialog } from "./ArchiveExpenseDialog.tsx";
import { type AllCostsFilter as Filter, allCostsQueryOptions } from "./queries.ts";
import "../ui/record-table.css";
import "./all-costs.css";

const EMPTY_MESSAGES: Record<Filter, { title: string; body?: string }> = {
  active: { title: "No expenses yet" },
  archived: { title: "No archived expenses", body: "Expenses you archive show here." },
};

export function AllCostsPage({ filter }: { filter: Filter }) {
  const expenses = useQuery(allCostsQueryOptions(filter));
  const [adding, setAdding] = useState(false);
  const [archiving, setArchiving] = useState<ExpenseSummary>();

  const hasExpenses = (expenses.data?.length ?? 0) > 0;
  const emptyStateOffersAdd = filter === "active";
  const showHeaderAdd = expenses.isSuccess && (hasExpenses || !emptyStateOffersAdd);
  const empty = EMPTY_MESSAGES[filter];

  return (
    <main className="page">
      <div className="page-header">
        <h1>All costs</h1>
        {showHeaderAdd && (
          <button type="button" className="button button-primary" onClick={() => setAdding(true)}>
            Add expense
          </button>
        )}
      </div>

      <AllCostsFilter value={filter} />

      {expenses.isPending && (
        <p className="card state" role="status">
          Loading costs…
        </p>
      )}

      {expenses.isError && (
        <section className="card state" role="alert">
          <h2>We couldn't load your costs</h2>
          <p>Check your connection and try again.</p>
          <button type="button" className="button" onClick={() => void expenses.refetch()}>
            Try again
          </button>
        </section>
      )}

      {expenses.isSuccess && !hasExpenses && (
        <section className="card state">
          <h2>{empty.title}</h2>
          {empty.body && <p>{empty.body}</p>}
          {emptyStateOffersAdd && (
            <button type="button" className="button button-primary" onClick={() => setAdding(true)}>
              Add expense
            </button>
          )}
        </section>
      )}

      {expenses.isSuccess && hasExpenses && (
        <AllCostsTable expenses={expenses.data} onArchive={setArchiving} />
      )}

      <AddExpenseDialog open={adding} onClose={() => setAdding(false)} />
      <ArchiveExpenseDialog expense={archiving} onClose={() => setArchiving(undefined)} />
    </main>
  );
}
