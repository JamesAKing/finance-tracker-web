import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { Category } from "../api/generated/index.ts";
import { CategoriesTable } from "./CategoriesTable.tsx";

const created = new Date("2026-11-01T10:00:00.000Z");

const active: Category = {
  id: "active-1",
  name: "Groceries",
  archivedAt: null,
  createdAt: created,
  updatedAt: created,
};

const archived: Category = {
  id: "archived-1",
  name: "Old gym",
  archivedAt: new Date("2026-11-02T10:00:00.000Z"),
  createdAt: created,
  updatedAt: created,
};

function renderTable() {
  const handlers = { onEdit: vi.fn(), onArchive: vi.fn(), onRestore: vi.fn() };
  render(<CategoriesTable categories={[active, archived]} {...handlers} />);
  return handlers;
}

function row(name: string) {
  return screen.getByRole("row", { name: new RegExp(name) });
}

beforeAll(() => {
  if (!("hidePopover" in HTMLElement.prototype)) {
    Object.defineProperty(HTMLElement.prototype, "hidePopover", { value: () => {} });
  }
});

afterEach(cleanup);

describe("CategoriesTable", () => {
  it("shows each category with its status", () => {
    renderTable();

    expect(within(row("Groceries")).getByText("Active")).toBeTruthy();
    expect(within(row("Old gym")).getByText("Archived")).toBeTruthy();
  });

  it("offers archive for an active category and restore for an archived one", () => {
    const { onArchive, onRestore } = renderTable();

    fireEvent.click(
      within(row("Groceries")).getByRole("menuitem", { hidden: true, name: "Archive" }),
    );
    fireEvent.click(
      within(row("Old gym")).getByRole("menuitem", { hidden: true, name: "Restore" }),
    );

    expect(onArchive).toHaveBeenCalledWith(active);
    expect(onRestore).toHaveBeenCalledWith(archived);
    expect(
      within(row("Groceries")).queryByRole("menuitem", { hidden: true, name: "Restore" }),
    ).toBeNull();
  });

  it("passes the category to edit", () => {
    const { onEdit } = renderTable();

    fireEvent.click(within(row("Old gym")).getByRole("menuitem", { hidden: true, name: "Edit" }));

    expect(onEdit).toHaveBeenCalledWith(archived);
  });
});
