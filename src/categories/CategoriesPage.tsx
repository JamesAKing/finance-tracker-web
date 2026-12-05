import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { Category } from "../api/generated/index.ts";
import { AddCategoryDialog } from "./AddCategoryDialog.tsx";
import { CategoriesTable } from "./CategoriesTable.tsx";
import { EditCategoryDialog } from "./EditCategoryDialog.tsx";
import {
  type CategoryFilter,
  categoriesQueryOptions,
  useArchiveCategory,
  useRestoreCategory,
} from "./queries.ts";
import { StatusFilter } from "./StatusFilter.tsx";
import "../ui/record-table.css";

const EMPTY_MESSAGES: Record<CategoryFilter, { title: string; body: string }> = {
  active: { title: "No active categories", body: "Add a category to get started." },
  all: { title: "No categories yet", body: "Add a category to get started." },
  archived: { title: "No archived categories", body: "Categories you archive show here." },
};

export function CategoriesPage({ filter }: { filter: CategoryFilter }) {
  const categories = useQuery(categoriesQueryOptions(filter));
  const archive = useArchiveCategory();
  const restore = useRestoreCategory();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Category>();

  const hasCategories = (categories.data?.length ?? 0) > 0;
  const emptyStateOffersAdd = filter !== "archived";
  const showHeaderAdd = categories.isSuccess && (hasCategories || !emptyStateOffersAdd);
  const actionFailed = archive.isError || restore.isError;

  return (
    <main className="page">
      <div className="page-header">
        <h1>Categories</h1>
        {showHeaderAdd && (
          <button type="button" className="button button-primary" onClick={() => setAdding(true)}>
            Add category
          </button>
        )}
      </div>

      <StatusFilter value={filter} />

      {actionFailed && (
        <p className="alert" role="alert">
          We couldn't update the category. Try again.
        </p>
      )}

      {categories.isPending && (
        <p className="card state" role="status">
          Loading categories…
        </p>
      )}

      {categories.isError && (
        <section className="card state" role="alert">
          <h2>We couldn't load your categories</h2>
          <p>Check your connection and try again.</p>
          <button type="button" className="button" onClick={() => void categories.refetch()}>
            Try again
          </button>
        </section>
      )}

      {categories.isSuccess && !hasCategories && (
        <section className="card state">
          <h2>{EMPTY_MESSAGES[filter].title}</h2>
          <p>{EMPTY_MESSAGES[filter].body}</p>
          {emptyStateOffersAdd && (
            <button type="button" className="button button-primary" onClick={() => setAdding(true)}>
              Add category
            </button>
          )}
        </section>
      )}

      {categories.isSuccess && hasCategories && (
        <CategoriesTable
          categories={categories.data}
          onEdit={setEditing}
          onArchive={(category) => archive.mutate(category.id)}
          onRestore={(category) => restore.mutate(category.id)}
        />
      )}

      <AddCategoryDialog open={adding} onClose={() => setAdding(false)} />
      <EditCategoryDialog category={editing} onClose={() => setEditing(undefined)} />
    </main>
  );
}
