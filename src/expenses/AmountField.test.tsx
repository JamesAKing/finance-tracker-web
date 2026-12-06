import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { AmountField } from "./AmountField.tsx";

function Harness() {
  const [value, setValue] = useState("");
  return <AmountField label="Amount" value={value} onChange={setValue} error={undefined} />;
}

afterEach(cleanup);

describe("AmountField", () => {
  it("shows 2 decimal places when the user leaves the field", () => {
    render(<Harness />);
    const input = screen.getByLabelText<HTMLInputElement>("Amount");

    fireEvent.change(input, { target: { value: "1200.5" } });
    fireEvent.blur(input);

    expect(input.value).toBe("1,200.50");
  });

  it("leaves text it can't read for the error to explain", () => {
    render(<Harness />);
    const input = screen.getByLabelText<HTMLInputElement>("Amount");

    fireEvent.change(input, { target: { value: "abc" } });
    fireEvent.blur(input);

    expect(input.value).toBe("abc");
  });
});
