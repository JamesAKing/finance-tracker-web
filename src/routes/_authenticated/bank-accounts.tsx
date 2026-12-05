import { createFileRoute } from "@tanstack/react-router";
import { BankAccountsPage } from "../../bank-accounts/BankAccountsPage.tsx";
import { BANK_ACCOUNT_FILTERS, type BankAccountFilter } from "../../bank-accounts/queries.ts";

function isFilter(value: unknown): value is BankAccountFilter {
  return BANK_ACCOUNT_FILTERS.includes(value as BankAccountFilter);
}

export const Route = createFileRoute("/_authenticated/bank-accounts")({
  validateSearch: (search: Record<string, unknown>): { status?: BankAccountFilter } =>
    isFilter(search.status) ? { status: search.status } : {},
  component: BankAccountsRoute,
});

function BankAccountsRoute() {
  const { status = "active" } = Route.useSearch();

  return <BankAccountsPage filter={status} />;
}
