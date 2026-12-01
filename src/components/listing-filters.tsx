import { Search, SlidersHorizontal, X } from "lucide-react";
import { type ReactNode, useState } from "react";
import { cn } from "@/lib/utils";

/** Sidebar on desktop, collapsible panel on mobile. */
export function FilterPanel({
  activeCount,
  onClear,
  children,
}: {
  activeCount: number;
  onClear: () => void;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <aside className="lg:sticky lg:top-28 lg:self-start">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-lg border border-border bg-white px-4 py-3 text-sm font-semibold lg:hidden"
      >
        <span className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-primary" />
          Filters
          {activeCount > 0 && (
            <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] text-primary-foreground">
              {activeCount}
            </span>
          )}
        </span>
        <span className="text-xs font-medium text-muted-foreground">{open ? "Hide" : "Show"}</span>
      </button>

      <div
        className={cn(
          "mt-3 rounded-xl border border-border bg-white p-5 lg:mt-0 lg:block",
          open ? "block" : "hidden"
        )}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Filters</h2>
          {activeCount > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="text-xs font-medium text-primary hover:underline"
            >
              Clear all
            </button>
          )}
        </div>
        <div className="space-y-6">{children}</div>
      </div>
    </aside>
  );
}

export function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </p>
      {children}
    </div>
  );
}

/** Single-choice vertical list with an "all" entry. */
export function OptionList({
  options,
  value,
  onChange,
  allLabel,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
  allLabel: string;
}) {
  const item = (label: string, v: string) => {
    const active = value === v;
    return (
      <button
        key={v || "__all__"}
        type="button"
        onClick={() => onChange(v)}
        className={cn(
          "flex w-full items-center rounded-md px-3 py-2 text-left text-sm transition-colors",
          active
            ? "bg-accent font-semibold text-primary"
            : "text-foreground/80 hover:bg-wash hover:text-foreground"
        )}
      >
        <span className="truncate">{label}</span>
      </button>
    );
  };

  return (
    <div className="-mx-1 max-h-72 space-y-0.5 overflow-y-auto px-1">
      {item(allLabel, "")}
      {options.map((o) => item(o, o))}
    </div>
  );
}

export function SearchBar({
  value,
  onChange,
  onEnter,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  onEnter?: () => void;
  placeholder: string;
}) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onEnter?.()}
        className="h-12 w-full rounded-lg border border-border bg-white pl-11 pr-10 text-sm placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/15"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

/** "N found" line with removable chips. */
export function ResultsBar({
  loading,
  total,
  noun,
  plural,
  chips,
}: {
  loading: boolean;
  total: number;
  noun: string;
  /** Defaults to `noun` + "s". */
  plural?: string;
  chips: { label: string; onRemove: () => void }[];
}) {
  return (
    <div className="flex min-h-6 flex-wrap items-center gap-2">
      {!loading && (
        <span className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{total}</span>{" "}
          {total === 1 ? noun : (plural ?? `${noun}s`)} found
        </span>
      )}
      {chips.map((c) => (
        <span
          key={c.label}
          className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-primary"
        >
          {c.label}
          <button type="button" onClick={c.onRemove} aria-label={`Remove ${c.label}`}>
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
    </div>
  );
}
