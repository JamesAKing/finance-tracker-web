import type { MonthSummary } from "../api/generated/index.ts";
import {
  formatComparedMonth,
  formatMoney,
  formatMonthChange,
  formatShortDate,
  listNames,
  shiftMonth,
} from "./format.ts";
import "./summary-cards.css";

type SummaryCardsProps = {
  month: string;
  summary: MonthSummary;
};

function direction(changeMinor: number) {
  if (changeMinor > 0) return "up";
  return changeMinor < 0 ? "down" : "same";
}

function NextDueCard({ summary }: { summary: MonthSummary }) {
  const { nextDue, period } = summary;

  return (
    <section className="card summary-card" aria-labelledby="summary-next-due">
      <h2 id="summary-next-due" className="summary-label">
        Next due
      </h2>
      {nextDue ? (
        <>
          <p className="summary-value">
            {formatShortDate(nextDue.date)} · {formatMoney(nextDue.totalMinor)}
          </p>
          <p className="summary-detail">
            {listNames(nextDue.expenses.map((expense) => expense.name))}
          </p>
        </>
      ) : (
        <p className="summary-detail">
          {period === "current" ? "Nothing else due this month" : "Nothing due this month"}
        </p>
      )}
    </section>
  );
}

export function SummaryCards({ month, summary }: SummaryCardsProps) {
  const changeMinor = summary.totalMinor - summary.previousTotalMinor;

  return (
    <div className="summary-cards">
      <section className="card summary-card" aria-labelledby="summary-total">
        <h2 id="summary-total" className="summary-label">
          Monthly total
        </h2>
        <p className="summary-value">{formatMoney(summary.totalMinor)}</p>
      </section>

      <section className="card summary-card" aria-labelledby="summary-change">
        <h2 id="summary-change" className="summary-label">
          Change
        </h2>
        <p className="summary-value" data-direction={direction(changeMinor)}>
          {formatMonthChange(changeMinor)}
        </p>
        <p className="summary-detail">{formatComparedMonth(month, shiftMonth(month, -1))}</p>
      </section>

      <section className="card summary-card" aria-labelledby="summary-still-to-pay">
        <h2 id="summary-still-to-pay" className="summary-label">
          Still to pay
        </h2>
        <p className="summary-value">{formatMoney(summary.stillToPayMinor)}</p>
      </section>

      {summary.period !== "past" && <NextDueCard summary={summary} />}
    </div>
  );
}
