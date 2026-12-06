import { createFileRoute } from "@tanstack/react-router";
import { AllCostsPage } from "../../expenses/AllCostsPage.tsx";
import { ALL_COSTS_FILTERS, type AllCostsFilter } from "../../expenses/queries.ts";

function isFilter(value: unknown): value is AllCostsFilter {
  return ALL_COSTS_FILTERS.includes(value as AllCostsFilter);
}

export const Route = createFileRoute("/_authenticated/all-costs")({
  validateSearch: (search: Record<string, unknown>): { status?: AllCostsFilter } =>
    isFilter(search.status) ? { status: search.status } : {},
  component: AllCostsRoute,
});

function AllCostsRoute() {
  const { status = "active" } = Route.useSearch();

  return <AllCostsPage filter={status} />;
}
