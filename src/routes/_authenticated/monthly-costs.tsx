import { createFileRoute } from "@tanstack/react-router";
import { MonthlyCostsPage } from "../../expenses/MonthlyCostsPage.tsx";

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export const Route = createFileRoute("/_authenticated/monthly-costs")({
  validateSearch: (search: Record<string, unknown>): { month?: string } =>
    typeof search.month === "string" && MONTH_PATTERN.test(search.month)
      ? { month: search.month }
      : {},
  component: ExpensesRoute,
});

function ExpensesRoute() {
  const { month } = Route.useSearch();

  return <MonthlyCostsPage month={month} />;
}
