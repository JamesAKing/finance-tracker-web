import { Link } from "@tanstack/react-router";
import { BANK_ACCOUNT_FILTERS, type BankAccountFilter } from "./queries.ts";

const LABELS: Record<BankAccountFilter, string> = {
  active: "Active",
  all: "All",
  archived: "Archived",
};

export function StatusFilter({ value }: { value: BankAccountFilter }) {
  return (
    <nav aria-label="Filter bank accounts" className="segmented">
      {BANK_ACCOUNT_FILTERS.map((filter) => (
        <Link
          key={filter}
          to="/bank-accounts"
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
