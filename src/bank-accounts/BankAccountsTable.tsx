import type { BankAccount } from "../api/generated/index.ts";
import { Menu, type MenuItem } from "../ui/Menu.tsx";

type BankAccountsTableProps = {
  bankAccounts: BankAccount[];
  onEdit: (bankAccount: BankAccount) => void;
  onArchive: (bankAccount: BankAccount) => void;
  onRestore: (bankAccount: BankAccount) => void;
};

export function BankAccountsTable({
  bankAccounts,
  onEdit,
  onArchive,
  onRestore,
}: BankAccountsTableProps) {
  return (
    <table className="card bank-accounts-table">
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Status</th>
          <th scope="col">
            <span className="visually-hidden">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {bankAccounts.map((bankAccount) => {
          const archived = bankAccount.archivedAt !== null;
          const items: MenuItem[] = [
            { label: "Edit", onSelect: () => onEdit(bankAccount) },
            archived
              ? { label: "Restore", onSelect: () => onRestore(bankAccount) }
              : { label: "Archive", onSelect: () => onArchive(bankAccount), tone: "danger" },
          ];

          return (
            <tr key={bankAccount.id} data-archived={archived}>
              <td className="bank-account-name">{bankAccount.name}</td>
              <td>
                <span className="status-label" data-status={archived ? "archived" : "active"}>
                  {archived ? "Archived" : "Active"}
                </span>
              </td>
              <td className="bank-account-actions">
                <Menu label={`Actions for ${bankAccount.name}`} items={items} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
