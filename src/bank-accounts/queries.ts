import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { bankAccountsApi } from "../api/client.ts";
import { retryCreate } from "../api/retry-create.ts";

export const BANK_ACCOUNT_FILTERS = ["active", "all", "archived"] as const;

export type BankAccountFilter = (typeof BANK_ACCOUNT_FILTERS)[number];

const bankAccountsKey = ["bank-accounts"] as const;

export function bankAccountsQueryOptions(filter: BankAccountFilter) {
  return queryOptions({
    queryKey: [...bankAccountsKey, filter],
    queryFn: () => bankAccountsApi.listBankAccounts(filter === "all" ? {} : { status: filter }),
  });
}

function useBankAccountMutation<Variables>(
  mutationFn: (variables: Variables) => Promise<void>,
  { retry }: { retry?: typeof retryCreate } = {},
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    retry,
    onSettled: () => queryClient.invalidateQueries({ queryKey: bankAccountsKey }),
  });
}

export function useCreateBankAccount() {
  return useBankAccountMutation(
    ({ name, idempotencyKey }: { name: string; idempotencyKey: string }) =>
      bankAccountsApi.createBankAccount({ idempotencyKey, bankAccountInput: { name } }),
    { retry: retryCreate },
  );
}

export function useRenameBankAccount() {
  return useBankAccountMutation(({ id, name }: { id: string; name: string }) =>
    bankAccountsApi.updateBankAccount({ bankAccountId: id, bankAccountInput: { name } }),
  );
}

export function useArchiveBankAccount() {
  return useBankAccountMutation((id: string) =>
    bankAccountsApi.archiveBankAccount({ bankAccountId: id }),
  );
}

export function useRestoreBankAccount() {
  return useBankAccountMutation((id: string) =>
    bankAccountsApi.restoreBankAccount({ bankAccountId: id }),
  );
}
