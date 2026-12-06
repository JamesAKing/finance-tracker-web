import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { expensesApi } from "../api/client.ts";
import { type ExpenseInput, ResponseError } from "../api/generated/index.ts";

const expensesKey = ["expenses"] as const;

export const ALL_COSTS_FILTERS = ["active", "archived"] as const;

export type AllCostsFilter = (typeof ALL_COSTS_FILTERS)[number];

export function allCostsQueryOptions(filter: AllCostsFilter) {
  return queryOptions({
    queryKey: [...expensesKey, "all", filter],
    queryFn: () => expensesApi.listExpenses({ status: filter }),
  });
}

export function useArchiveExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (expenseId: string) => expensesApi.archiveExpense({ expenseId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: expensesKey }),
  });
}

export function monthlyExpensesQueryOptions(month: string | undefined) {
  return queryOptions({
    queryKey: [...expensesKey, "monthly", month ?? "current"],
    queryFn: () => expensesApi.listMonthlyExpenses(month ? { month } : {}),
  });
}

async function problemDetail(error: unknown) {
  if (!(error instanceof ResponseError) || error.response.status !== 400) return undefined;
  try {
    const problem = (await error.response.json()) as { detail?: unknown };
    return typeof problem.detail === "string" ? problem.detail : undefined;
  } catch {
    return undefined;
  }
}

export class ExpenseRefused extends Error {}

export function useCreateExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      expenseInput,
      idempotencyKey,
    }: {
      expenseInput: ExpenseInput;
      idempotencyKey: string;
    }) => {
      try {
        await expensesApi.createExpense({ expenseInput, idempotencyKey });
      } catch (error) {
        const detail = await problemDetail(error);
        throw detail ? new ExpenseRefused(detail) : error;
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: expensesKey }),
  });
}
