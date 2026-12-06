import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { type MonthSummary, parseDate } from "../api/generated/index.ts";
import { SummaryCards } from "./SummaryCards.tsx";

const current: MonthSummary = {
  period: "current",
  totalMinor: 155_000,
  previousTotalMinor: 135_000,
  stillToPayMinor: 50_000,
  nextDue: {
    date: parseDate("2026-12-11"),
    totalMinor: 30_000,
    expenses: [
      { id: "shop", name: "Food shop", amountMinor: 10_000 },
      { id: "boiler", name: "Boiler repair", amountMinor: 20_000 },
    ],
  },
};

function card(label: string) {
  return screen.getByRole("region", { name: label });
}

afterEach(cleanup);

describe("SummaryCards", () => {
  it("shows the total, the change, still to pay and next due", () => {
    render(<SummaryCards month="2026-12" summary={current} />);

    expect(within(card("Monthly total")).getByText("£1,550.00")).toBeTruthy();
    expect(within(card("Change")).getByText("+£200.00")).toBeTruthy();
    expect(within(card("Change")).getByText("vs November")).toBeTruthy();
    expect(within(card("Still to pay")).getByText("£500.00")).toBeTruthy();
    expect(within(card("Next due")).getByText("11 Dec · £300.00")).toBeTruthy();
    expect(within(card("Next due")).getByText("Food shop, Boiler repair")).toBeTruthy();
  });

  it("marks a rise as up and a fall as down", () => {
    const { rerender } = render(<SummaryCards month="2026-12" summary={current} />);
    expect(within(card("Change")).getByText("+£200.00").dataset.direction).toBe("up");

    rerender(
      <SummaryCards month="2026-12" summary={{ ...current, previousTotalMinor: 160_000 }} />,
    );
    expect(within(card("Change")).getByText("−£50.00").dataset.direction).toBe("down");
  });

  it("names the year when the month before is in another year", () => {
    render(<SummaryCards month="2027-01" summary={current} />);

    expect(within(card("Change")).getByText("vs December 2026")).toBeTruthy();
  });

  it("hides next due for a past month", () => {
    render(
      <SummaryCards month="2026-11" summary={{ ...current, period: "past", nextDue: null }} />,
    );

    expect(screen.queryByRole("region", { name: "Next due" })).toBeNull();
  });

  it("says when nothing else is due this month", () => {
    render(<SummaryCards month="2026-12" summary={{ ...current, nextDue: null }} />);

    expect(within(card("Next due")).getByText("Nothing else due this month")).toBeTruthy();
  });
});
