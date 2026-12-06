import {
  type ExpenseSummary,
  type Frequency,
  type MonthlyExpense,
  parseDate,
} from "../api/generated/index.ts";

const UNIT_NAMES = { week: "week", month: "month", year: "year" } as const;
const EVERY_ONE = { week: "Weekly", month: "Monthly", year: "Yearly" } as const;

const monthLabel = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });
const monthNameLabel = new Intl.DateTimeFormat("en-GB", { month: "long" });
const shortDateLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const dateLabel = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatPence(pence: number) {
  const pounds = Math.floor(pence / 100).toLocaleString("en-GB");
  const rest = String(pence % 100).padStart(2, "0");
  return `${pounds}.${rest}`;
}

export function formatMoney(pence: number) {
  return `£${formatPence(pence)}`;
}

export function formatMonthAmount({
  monthTotalMinor,
  paymentCount,
  amountMinor,
  spread,
}: MonthlyExpense) {
  const total = formatMoney(monthTotalMinor);
  if (spread) return `${total} (of ${formatMoney(amountMinor)})`;
  if (paymentCount === 1) return total;
  if (monthTotalMinor === paymentCount * amountMinor) {
    return `${total} (${paymentCount} × ${formatMoney(amountMinor)})`;
  }
  return `${total} (${paymentCount} payments)`;
}

export function formatFrequency(frequency: Frequency | null) {
  if (!frequency) return "One-off";
  if (frequency.count === 1) return EVERY_ONE[frequency.unit];
  return `Every ${frequency.count} ${UNIT_NAMES[frequency.unit]}s`;
}

export function toDate(value: Date | string) {
  return parseDate(value);
}

export function formatDate(date: Date | string) {
  return dateLabel.format(toDate(date));
}

export function formatDueDates(dates: (Date | string)[]) {
  return dates.map(formatDate).join(", ");
}

export function formatMonth(month: string) {
  return monthLabel.format(toDate(`${month}-01`));
}

export function shiftMonth(month: string, by: number) {
  const [year = 0, monthNumber = 1] = month.split("-").map(Number);
  const index = year * 12 + (monthNumber - 1) + by;
  const shiftedYear = Math.floor(index / 12);
  const shiftedMonth = (index % 12) + 1;
  return `${String(shiftedYear).padStart(4, "0")}-${String(shiftedMonth).padStart(2, "0")}`;
}

export function formatStatus({ archivedAt, status, endDate }: ExpenseSummary) {
  if (archivedAt) return "Archived";
  if (status === "ending" && endDate) return `Ends ${formatDate(endDate)}`;
  return status === "ended" ? "Ended" : "Active";
}

export function formatShortDate(date: Date | string) {
  return shortDateLabel.format(toDate(date));
}

export function formatMonthChange(changeMinor: number) {
  if (changeMinor === 0) return "No change";
  const sign = changeMinor > 0 ? "+" : "−";
  return `${sign}${formatMoney(Math.abs(changeMinor))}`;
}

export function formatComparedMonth(month: string, previous: string) {
  const sameYear = month.slice(0, 4) === previous.slice(0, 4);
  const date = toDate(`${previous}-01`);
  return `vs ${sameYear ? monthNameLabel.format(date) : monthLabel.format(date)}`;
}

export function listNames(names: string[], shown = 3) {
  const listed = names.slice(0, shown).join(", ");
  const more = names.length - shown;
  return more > 0 ? `${listed} +${more} more` : listed;
}
