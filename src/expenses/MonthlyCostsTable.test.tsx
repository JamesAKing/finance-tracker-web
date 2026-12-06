import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { MonthlyExpense } from "../api/generated/index.ts";
import { MonthlyCostsTable } from "./MonthlyCostsTable.tsx";

const reference = (name: string) => ({ id: `${name}-id`, name, archived: false });

const weeklyShop: MonthlyExpense = {
  id: "shop-1",
  type: "recurring",
  name: "Food shop",
  amountMinor: 10_000,
  frequency: { count: 1, unit: "week" },
  bankAccount: reference("Joint account"),
  category: reference("Groceries"),
  monthTotalMinor: 40_000,
  paymentCount: 4,
  dueDates: ["2026-12-04", "2026-12-11", "2026-12-18", "2026-12-25"] as unknown as Date[],
  spread: false,
};

afterEach(cleanup);

describe("MonthlyCostsTable", () => {
  it("shows each column for an expense", () => {
    render(<MonthlyCostsTable expenses={[weeklyShop]} />);

    const row = screen.getByRole("row", { name: /Food shop/ });
    expect(within(row).getByText("£400.00 (4 × £100.00)")).toBeTruthy();
    expect(within(row).getByText("4 Dec 2026, 11 Dec 2026, 18 Dec 2026, 25 Dec 2026")).toBeTruthy();
    expect(within(row).getByText("Weekly")).toBeTruthy();
    expect(within(row).getByText("Joint account")).toBeTruthy();
    expect(within(row).getByText("Groceries")).toBeTruthy();
  });
});
