import { describe, expect, it } from "vitest";
import { type ExpenseSummary, type MonthlyExpense, parseDate } from "../api/generated/index.ts";
import {
  formatDueDates,
  formatFrequency,
  formatMoney,
  formatMonth,
  formatMonthAmount,
  formatStatus,
  listNames,
  shiftMonth,
} from "./format.ts";

const row = (values: Partial<MonthlyExpense>) =>
  ({ monthTotalMinor: 95_000, paymentCount: 1, amountMinor: 95_000, ...values }) as MonthlyExpense;

describe("formatMoney", () => {
  it("shows pounds and pence with thousands separators", () => {
    expect(formatMoney(5)).toBe("£0.05");
    expect(formatMoney(95_000)).toBe("£950.00");
    expect(formatMoney(123_456_789)).toBe("£1,234,567.89");
  });
});

describe("formatMonthAmount", () => {
  it("shows the total alone for one payment", () => {
    expect(formatMonthAmount(row({}))).toBe("£950.00");
  });

  it("shows how the total is made up for several payments", () => {
    expect(
      formatMonthAmount(row({ monthTotalMinor: 40_000, paymentCount: 4, amountMinor: 10_000 })),
    ).toBe("£400.00 (4 × £100.00)");
  });

  it("shows a spread cost's share of the full amount", () => {
    expect(
      formatMonthAmount(
        row({ monthTotalMinor: 4_000, paymentCount: 1, amountMinor: 48_000, spread: true }),
      ),
    ).toBe("£40.00 (of £480.00)");
  });

  it("shows the number of payments when the price changed in the month", () => {
    expect(
      formatMonthAmount(row({ monthTotalMinor: 5_600, paymentCount: 5, amountMinor: 1_200 })),
    ).toBe("£56.00 (5 payments)");
  });
});

describe("formatFrequency", () => {
  it("names common frequencies and counts the rest", () => {
    expect(formatFrequency({ count: 1, unit: "month" })).toBe("Monthly");
    expect(formatFrequency({ count: 1, unit: "week" })).toBe("Weekly");
    expect(formatFrequency({ count: 6, unit: "week" })).toBe("Every 6 weeks");
    expect(formatFrequency(null)).toBe("One-off");
  });
});

describe("dates and months", () => {
  it("formats due dates as full dates", () => {
    expect(formatDueDates(["2026-12-04", "2026-12-11"])).toBe("4 Dec 2026, 11 Dec 2026");
  });

  it("formats a month in full", () => {
    expect(formatMonth("2026-12")).toBe("December 2026");
  });

  it("moves between months across years", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2027-01", -1)).toBe("2026-12");
    expect(shiftMonth("2026-06", -1)).toBe("2026-05");
  });
});

describe("formatStatus", () => {
  const summary = (values: Partial<ExpenseSummary>) =>
    ({ archivedAt: null, status: "active", endDate: null, ...values }) as ExpenseSummary;

  it("shows the end date while an expense is ending", () => {
    expect(formatStatus(summary({ status: "ending", endDate: parseDate("2027-05-20") }))).toBe(
      "Ends 20 May 2027",
    );
  });

  it("names the other statuses, with archived first", () => {
    expect(formatStatus(summary({}))).toBe("Active");
    expect(formatStatus(summary({ status: "ended" }))).toBe("Ended");
    expect(formatStatus(summary({ status: "ended", archivedAt: new Date() }))).toBe("Archived");
  });
});

describe("listNames", () => {
  it("lists up to 3 names, then says how many more", () => {
    expect(listNames(["A", "B"])).toBe("A, B");
    expect(listNames(["A", "B", "C", "D", "E"])).toBe("A, B, C +2 more");
  });
});
