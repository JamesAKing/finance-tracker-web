import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { AddExpenseDialog } from "./AddExpenseDialog.tsx";
import { formatMonth, shiftMonth } from "./format.ts";
import { MonthlyCostsTable } from "./MonthlyCostsTable.tsx";
import { monthlyExpensesQueryOptions } from "./queries.ts";
import { SummaryCards } from "./SummaryCards.tsx";
import "../ui/record-table.css";
import "./monthly-costs.css";

function MonthNav({ month }: { month: string }) {
  return (
    <nav aria-label="Month" className="month-nav">
      <Link
        to="/monthly-costs"
        search={{ month: shiftMonth(month, -1) }}
        className="button button-ghost icon-button"
      >
        <span aria-hidden="true">‹</span>
        <span className="visually-hidden">Previous month</span>
      </Link>
      <h2>{formatMonth(month)}</h2>
      <Link
        to="/monthly-costs"
        search={{ month: shiftMonth(month, 1) }}
        className="button button-ghost icon-button"
      >
        <span aria-hidden="true">›</span>
        <span className="visually-hidden">Next month</span>
      </Link>
    </nav>
  );
}

export function MonthlyCostsPage({ month }: { month: string | undefined }) {
  const monthly = useQuery(monthlyExpensesQueryOptions(month));
  const [adding, setAdding] = useState(false);

  const shownMonth = monthly.data?.month ?? month;
  const hasExpenses = (monthly.data?.expenses.length ?? 0) > 0;

  return (
    <main className="page">
      <div className="page-header">
        <h1>Monthly costs</h1>
        {monthly.isSuccess && hasExpenses && (
          <button type="button" className="button button-primary" onClick={() => setAdding(true)}>
            Add expense
          </button>
        )}
      </div>

      {shownMonth && <MonthNav month={shownMonth} />}

      {monthly.isSuccess && (
        <SummaryCards month={monthly.data.month} summary={monthly.data.summary} />
      )}

      {monthly.isPending && (
        <p className="card state" role="status">
          Loading costs…
        </p>
      )}

      {monthly.isError && (
        <section className="card state" role="alert">
          <h2>We couldn't load your costs</h2>
          <p>Check your connection and try again.</p>
          <button type="button" className="button" onClick={() => void monthly.refetch()}>
            Try again
          </button>
        </section>
      )}

      {monthly.isSuccess && !hasExpenses && (
        <section className="card state">
          <h2>Nothing due in {formatMonth(monthly.data.month)}</h2>
          <button type="button" className="button button-primary" onClick={() => setAdding(true)}>
            Add expense
          </button>
        </section>
      )}

      {monthly.isSuccess && hasExpenses && <MonthlyCostsTable expenses={monthly.data.expenses} />}

      <AddExpenseDialog open={adding} onClose={() => setAdding(false)} />
    </main>
  );
}
