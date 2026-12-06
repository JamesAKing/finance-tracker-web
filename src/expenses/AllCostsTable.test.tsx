import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { type ExpenseSummary, parseDate } from "../api/generated/index.ts";
import { AllCostsTable } from "./AllCostsTable.tsx";

const reference = (name: string) => ({ id: `${name}-id`, name, archived: false });
const created = new Date("2026-11-01T10:00:00.000Z");

const gym: ExpenseSummary = {
  id: "gym-1",
  type: "recurring",
  name: "Gym",
  amountMinor: 3_500,
  frequency: { count: 1, unit: "month" },
  endDate: parseDate("2027-05-20"),
  bankAccount: reference("Current account"),
  category: reference("Entertainment"),
  status: "ending",
  nextDueDate: parseDate("2026-12-20"),
  archivedAt: null,
  createdAt: created,
};

const oldPhone: ExpenseSummary = {
  ...gym,
  id: "phone-1",
  name: "Old phone contract",
  endDate: null,
  status: "active",
  nextDueDate: null,
  archivedAt: new Date("2026-12-01T10:00:00.000Z"),
};

function row(name: string) {
  return screen.getByRole("row", { name: new RegExp(name) });
}

beforeAll(() => {
  if (!("hidePopover" in HTMLElement.prototype)) {
    Object.defineProperty(HTMLElement.prototype, "hidePopover", { value: () => {} });
  }
});

afterEach(cleanup);

describe("AllCostsTable", () => {
  it("shows the current values, next due date and status", () => {
    render(<AllCostsTable expenses={[gym]} onArchive={vi.fn()} />);

    const gymRow = row("Gym");
    expect(within(gymRow).getByText("£35.00")).toBeTruthy();
    expect(within(gymRow).getByText("20 Dec 2026")).toBeTruthy();
    expect(within(gymRow).getByText("Monthly")).toBeTruthy();
    expect(within(gymRow).getByText("Ends 20 May 2027")).toBeTruthy();
  });

  it("offers Archive for an active expense", () => {
    const onArchive = vi.fn();
    render(<AllCostsTable expenses={[gym]} onArchive={onArchive} />);

    fireEvent.click(within(row("Gym")).getByRole("menuitem", { name: "Archive", hidden: true }));

    expect(onArchive).toHaveBeenCalledWith(gym);
  });

  it("shows an archived expense with no actions and no next due date", () => {
    render(<AllCostsTable expenses={[oldPhone]} onArchive={vi.fn()} />);

    const phoneRow = row("Old phone contract");
    expect(within(phoneRow).getByText("Archived")).toBeTruthy();
    expect(within(phoneRow).getByText("None")).toBeTruthy();
    expect(within(phoneRow).queryByRole("button")).toBeNull();
  });
});
