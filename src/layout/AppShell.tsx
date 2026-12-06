import { Link } from "@tanstack/react-router";
import { type ReactNode, useId, useState } from "react";
import { LogoutButton } from "../session/LogoutButton.tsx";
import { useSession } from "../session/use-session.ts";
import "./app-shell.css";

const NAV_ITEMS = [
  { to: "/monthly-costs", label: "Monthly costs" },
  { to: "/all-costs", label: "All costs" },
  { to: "/bank-accounts", label: "Bank accounts" },
  { to: "/categories", label: "Categories" },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { user } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-bar">
          <Link to="/monthly-costs" className="app-brand">
            Finance Tracker
          </Link>
          <button
            type="button"
            className="button button-ghost icon-button app-menu-button"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span aria-hidden="true">{menuOpen ? "✕" : "☰"}</span>
            <span className="visually-hidden">Menu</span>
          </button>
        </div>
        <div id={menuId} className="app-menu" data-open={menuOpen}>
          <nav aria-label="Main" className="app-nav">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="app-nav-link"
                activeOptions={{ exact: true, includeSearch: false }}
                activeProps={{ "aria-current": "page" }}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="app-account">
            <span className="app-account-email">{user.email}</span>
            <LogoutButton />
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
