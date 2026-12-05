import { createFileRoute } from "@tanstack/react-router";
import { CategoriesPage } from "../../categories/CategoriesPage.tsx";
import { CATEGORY_FILTERS, type CategoryFilter } from "../../categories/queries.ts";

function isFilter(value: unknown): value is CategoryFilter {
  return CATEGORY_FILTERS.includes(value as CategoryFilter);
}

export const Route = createFileRoute("/_authenticated/categories")({
  validateSearch: (search: Record<string, unknown>): { status?: CategoryFilter } =>
    isFilter(search.status) ? { status: search.status } : {},
  component: CategoriesRoute,
});

function CategoriesRoute() {
  const { status = "active" } = Route.useSearch();

  return <CategoriesPage filter={status} />;
}
