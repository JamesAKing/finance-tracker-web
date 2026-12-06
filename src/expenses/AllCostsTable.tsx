import type { ExpenseSummary } from "../api/generated/index.ts";
import { Menu } from "../ui/Menu.tsx";
import { formatDate, formatFrequency, formatMoney, formatStatus } from "./format.ts";

type AllCostsTableProps = {
  expenses: ExpenseSummary[];
  onArchive: (expense: ExpenseSummary) => void;
};

function statusKey(expense: ExpenseSummary) {
  return expense.archivedAt ? "archived" : expense.status;
}

export function AllCostsTable({ expenses, onArchive }: AllCostsTableProps) {
  return (
    <table className="card record-table all-costs">
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Amount</th>
          <th scope="col">Next due</th>
          <th scope="col">Frequency</th>
          <th scope="col">Status</th>
          <th scope="col">Account</th>
          <th scope="col">Category</th>
          <th scope="col">
            <span className="visually-hidden">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {expenses.map((expense) => {
          const archived = expense.archivedAt !== null;

          return (
            <tr key={expense.id} data-archived={archived}>
              <td className="record-name">{expense.name}</td>
              <td className="all-amount">{formatMoney(expense.amountMinor)}</td>
              <td className="all-next-due">
                {expense.nextDueDate ? formatDate(expense.nextDueDate) : "None"}
              </td>
              <td className="all-frequency">{formatFrequency(expense.frequency)}</td>
              <td className="all-status">
                <span className="status-label" data-status={statusKey(expense)}>
                  {formatStatus(expense)}
                </span>
              </td>
              <td className="all-account">{expense.bankAccount.name}</td>
              <td className="all-category">{expense.category.name}</td>
              <td className="record-actions">
                {!archived && (
                  <Menu
                    label={`Actions for ${expense.name}`}
                    items={[
                      { label: "Archive", onSelect: () => onArchive(expense), tone: "danger" },
                    ]}
                  />
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
