import { Link } from "@tanstack/react-router";
import { CATEGORY_FILTERS, type CategoryFilter } from "./queries.ts";

const LABELS: Record<CategoryFilter, string> = {
  active: "Active",
  all: "All",
  archived: "Archived",
};

export function StatusFilter({ value }: { value: CategoryFilter }) {
  return (
    <nav aria-label="Filter categories" className="segmented">
      {CATEGORY_FILTERS.map((filter) => (
        <Link
          key={filter}
          to="/categories"
          search={{ status: filter }}
          className="segmented-option"
          data-selected={filter === value}
        >
          {LABELS[filter]}
        </Link>
      ))}
    </nav>
  );
}
