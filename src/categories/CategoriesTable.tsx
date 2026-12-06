import type { Category } from "../api/generated/index.ts";
import { Menu, type MenuItem } from "../ui/Menu.tsx";

type CategoriesTableProps = {
  categories: Category[];
  onEdit: (category: Category) => void;
  onArchive: (category: Category) => void;
  onRestore: (category: Category) => void;
};

export function CategoriesTable({
  categories,
  onEdit,
  onArchive,
  onRestore,
}: CategoriesTableProps) {
  return (
    <table className="card record-table">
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
        {categories.map((category) => {
          const archived = category.archivedAt !== null;
          const items: MenuItem[] = [
            { label: "Edit", onSelect: () => onEdit(category) },
            archived
              ? { label: "Restore", onSelect: () => onRestore(category) }
              : { label: "Archive", onSelect: () => onArchive(category), tone: "danger" },
          ];

          return (
            <tr key={category.id} data-archived={archived}>
              <td className="record-name">{category.name}</td>
              <td>
                <span className="status-label" data-status={archived ? "archived" : "active"}>
                  {archived ? "Archived" : "Active"}
                </span>
              </td>
              <td className="record-actions">
                <Menu label={`Actions for ${category.name}`} items={items} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
