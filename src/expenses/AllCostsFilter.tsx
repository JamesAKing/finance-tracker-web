import { Link } from "@tanstack/react-router";
import { ALL_COSTS_FILTERS, type AllCostsFilter as Filter } from "./queries.ts";

const LABELS: Record<Filter, string> = {
  active: "Active",
  archived: "Archived",
};

export function AllCostsFilter({ value }: { value: Filter }) {
  return (
    <nav aria-label="Filter costs" className="segmented">
      {ALL_COSTS_FILTERS.map((filter) => (
        <Link
          key={filter}
          to="/all-costs"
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
