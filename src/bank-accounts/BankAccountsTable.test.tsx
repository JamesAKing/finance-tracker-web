import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { BankAccount } from "../api/generated/index.ts";
import { BankAccountsTable } from "./BankAccountsTable.tsx";

const created = new Date("2026-11-01T10:00:00.000Z");

const active: BankAccount = {
  id: "active-1",
  name: "Joint account",
  archivedAt: null,
  createdAt: created,
  updatedAt: created,
};

const archived: BankAccount = {
  id: "archived-1",
  name: "Old savings",
  archivedAt: new Date("2026-11-02T10:00:00.000Z"),
  createdAt: created,
  updatedAt: created,
};

function renderTable() {
  const handlers = { onEdit: vi.fn(), onArchive: vi.fn(), onRestore: vi.fn() };
  render(<BankAccountsTable bankAccounts={[active, archived]} {...handlers} />);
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

describe("BankAccountsTable", () => {
  it("shows each bank account with its status", () => {
    renderTable();

    expect(within(row("Joint account")).getByText("Active")).toBeTruthy();
    expect(within(row("Old savings")).getByText("Archived")).toBeTruthy();
  });

  it("offers archive for an active bank account and restore for an archived one", () => {
    const { onArchive, onRestore } = renderTable();

    fireEvent.click(
      within(row("Joint account")).getByRole("menuitem", { hidden: true, name: "Archive" }),
    );
    fireEvent.click(
      within(row("Old savings")).getByRole("menuitem", { hidden: true, name: "Restore" }),
    );

    expect(onArchive).toHaveBeenCalledWith(active);
    expect(onRestore).toHaveBeenCalledWith(archived);
    expect(
      within(row("Joint account")).queryByRole("menuitem", { hidden: true, name: "Restore" }),
    ).toBeNull();
  });

  it("passes the bank account to edit", () => {
    const { onEdit } = renderTable();

    fireEvent.click(
      within(row("Old savings")).getByRole("menuitem", { hidden: true, name: "Edit" }),
    );

    expect(onEdit).toHaveBeenCalledWith(archived);
  });
});
