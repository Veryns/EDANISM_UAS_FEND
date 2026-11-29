"use client";

import { useEffect, useId, useRef, useState } from "react";

export default function PjSelect({
  id, value, options, onChange, ariaLabel,
}: {
  id?: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
  ariaLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  function toggle() {
    if (!open) setActive(Math.max(0, options.indexOf(value)));
    setOpen(!open);
  }
  function pick(v: string) {
    onChange(v);
    setOpen(false);
  }
  function onKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) { toggle(); return; }
      const d = e.key === "ArrowDown" ? 1 : -1;
      setActive((active + d + options.length) % options.length);
    } else if (e.key === "Enter" || e.key === " ") {
      if (open) { e.preventDefault(); pick(options[active]); }
    } else if (e.key === "Escape" || e.key === "Tab") {
      setOpen(false);
    }
  }

  return (
    <div className={"pj-select" + (open ? " open" : "")} ref={wrap}>
      <button
        type="button"
        id={id}
        className="pj-select-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        onClick={toggle}
        onKeyDown={onKey}
      >
        <span>{value}</span>
        <svg className="pj-select-chev" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
          <path d="M5 7.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <ul className="pj-select-list" role="listbox" id={listId}>
          {options.map((o, i) => (
            <li
              key={o}
              role="option"
              aria-selected={o === value}
              className={(o === value ? "selected " : "") + (i === active ? "active" : "")}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => { e.preventDefault(); pick(o); }}
            >
              <span>{o}</span>
              {o === value && (
                <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
                  <path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}