import { type CSSProperties, useId, useRef } from "react";
import "./menu.css";

export type MenuItem = {
  label: string;
  onSelect: () => void;
  tone?: "danger";
};

type MenuProps = {
  label: string;
  items: MenuItem[];
};

export function Menu({ label, items }: MenuProps) {
  const id = useId();
  const popoverRef = useRef<HTMLDivElement>(null);
  const anchor = { "--menu-anchor": `--menu-${id.replaceAll(":", "")}` } as CSSProperties;

  function select(item: MenuItem) {
    popoverRef.current?.hidePopover();
    item.onSelect();
  }

  return (
    <div className="menu" style={anchor}>
      <button
        type="button"
        className="button button-ghost icon-button menu-trigger"
        popoverTarget={id}
        aria-label={label}
      >
        <span aria-hidden="true">⋯</span>
      </button>
      <div ref={popoverRef} id={id} popover="auto" className="menu-popover" role="menu">
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            role="menuitem"
            className="menu-item"
            data-tone={item.tone}
            onClick={() => select(item)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
