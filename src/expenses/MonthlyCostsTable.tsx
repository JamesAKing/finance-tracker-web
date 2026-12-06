import type { MonthlyExpense } from "../api/generated/index.ts";
import { formatDueDates, formatFrequency, formatMonthAmount } from "./format.ts";

export function MonthlyCostsTable({ expenses }: { expenses: MonthlyExpense[] }) {
  return (
    <table className="card record-table monthly-costs">
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Amount</th>
          <th scope="col">Due</th>
          <th scope="col">Frequency</th>
          <th scope="col">Account</th>
          <th scope="col">Category</th>
        </tr>
      </thead>
      <tbody>
        {expenses.map((expense) => (
          <tr key={expense.id}>
            <td className="record-name">{expense.name}</td>
            <td className="monthly-amount">{formatMonthAmount(expense)}</td>
            <td className="monthly-due">{formatDueDates(expense.dueDates)}</td>
            <td className="monthly-frequency">{formatFrequency(expense.frequency)}</td>
            <td className="monthly-account">{expense.bankAccount.name}</td>
            <td className="monthly-category">{expense.category.name}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
