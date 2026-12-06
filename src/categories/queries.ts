import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { categoriesApi } from "../api/client.ts";

export const CATEGORY_FILTERS = ["active", "all", "archived"] as const;

export type CategoryFilter = (typeof CATEGORY_FILTERS)[number];

const categoriesKey = ["categories"] as const;

export function categoriesQueryOptions(filter: CategoryFilter) {
  return queryOptions({
    queryKey: [...categoriesKey, filter],
    queryFn: () => categoriesApi.listCategories(filter === "all" ? {} : { status: filter }),
  });
}

function useCategoryMutation<Variables>(mutationFn: (variables: Variables) => Promise<void>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: categoriesKey }),
  });
}

export function useCreateCategory() {
  return useCategoryMutation(({ name, idempotencyKey }: { name: string; idempotencyKey: string }) =>
    categoriesApi.createCategory({ idempotencyKey, categoryInput: { name } }),
  );
}

export function useRenameCategory() {
  return useCategoryMutation(({ id, name }: { id: string; name: string }) =>
    categoriesApi.updateCategory({ categoryId: id, categoryInput: { name } }),
  );
}

export function useArchiveCategory() {
  return useCategoryMutation((id: string) => categoriesApi.archiveCategory({ categoryId: id }));
}

export function useRestoreCategory() {
  return useCategoryMutation((id: string) => categoriesApi.restoreCategory({ categoryId: id }));
}
