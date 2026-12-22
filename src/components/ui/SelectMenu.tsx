"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { cn } from "@/lib/format";

export interface SelectOption {
  value: string;
  label: string;
  hint?: string;
  disabled?: boolean;
  leading?: ReactNode;
}

export type SelectVariant = "pill" | "compact" | "field" | "ghost";

interface SelectMenuProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  ariaLabel?: string;
  placeholder?: string;
  variant?: SelectVariant;
  className?: string;
  buttonClassName?: string;
  menuClassName?: string;
  /** Force the in-menu search field on/off. Defaults to on when there are more than 8 options. */
  searchable?: boolean;
  disabled?: boolean;
  id?: string;
  icon?: ReactNode;
  minMenuWidth?: number;
  maxMenuWidth?: number;
  /** Custom trigger content for the selected option (defaults to option.label). */
  renderValue?: (option: SelectOption | undefined) => ReactNode;
}

const VARIANT_CLASS: Record<SelectVariant, string> = {
  pill: "h-10 rounded-full bg-white px-4 text-xs font-medium text-ink shadow-[0_8px_22px_-20px_rgba(36,23,21,0.38)] transition-colors hover:bg-white focus-visible:bg-white",
  compact: "h-9 rounded-full bg-white px-3.5 text-[11px] font-medium text-ink shadow-[0_6px_18px_-16px_rgba(36,23,21,0.32)] transition-colors hover:bg-white focus-visible:bg-white",
  field: "h-[46px] w-full rounded-[0.95rem] bg-[#f5eee4] px-3.5 text-[13px] font-medium text-ink transition-colors hover:bg-[#f1e8db] focus-visible:bg-[#efe4d5]",
  ghost: "h-9 rounded-full border border-transparent bg-transparent px-3 text-xs font-medium text-ink-soft hover:bg-paper hover:text-ink",
};

interface MenuPosition {
  left: number;
  top?: number;
  bottom?: number;
  width: number;
  placement: "top" | "bottom";
}

/**
 * Modern accessible dropdown: animated glass menu rendered in a portal (never clipped by modals
 * or tables), search for long lists, keyboard navigation, selected check, and click-away close.
 */
export default function SelectMenu({
  value,
  onChange,
  options,
  ariaLabel,
  placeholder = "Select…",
  variant = "field",
  className,
  buttonClassName,
  menuClassName,
  searchable,
  disabled = false,
  id,
  icon,
  minMenuWidth = 0,
  maxMenuWidth = 380,
  renderValue,
}: SelectMenuProps) {
  const autoId = useId().replace(/[:]/g, "");
  const triggerId = id ?? `select-${autoId}`;
  const listboxId = `${triggerId}-listbox`;
  const isSearchable = searchable ?? options.length > 8;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [position, setPosition] = useState<MenuPosition | null>(null);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected = useMemo(() => options.find((option) => option.value === value), [options, value]);
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return options;
    return options.filter((option) =>
      [option.label, option.hint ?? ""].join(" ").toLowerCase().includes(needle)
    );
  }, [options, query]);

  const computePosition = useCallback(() => {
    const button = buttonRef.current;
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(Math.max(rect.width, minMenuWidth), maxMenuWidth, vw - 16);
    const estimated =
      Math.min(320, options.length * 42 + (isSearchable ? 58 : 0) + 20) + 14;
    const canGoDown = rect.bottom + estimated <= vh - 8;
    const canGoUp = rect.top - estimated >= 8;
    const placement: MenuPosition["placement"] = !canGoDown && canGoUp && rect.top > rect.height + 80 ? "top" : "bottom";
    let left = rect.left;
    if (left + width > vw - 8) left = vw - width - 8;
    if (left < 8) left = 8;
    setPosition({
      left,
      width,
      placement,
      top: placement === "bottom" ? rect.bottom + 8 : undefined,
      bottom: placement === "top" ? vh - rect.top + 8 : undefined,
    });
  }, [isSearchable, maxMenuWidth, minMenuWidth, options.length]);

  const openMenu = useCallback(() => {
    if (disabled) return;
    computePosition();
    setQuery("");
    const selectedIndex = options.findIndex((option) => option.value === value);
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : Math.max(0, options.findIndex((option) => !option.disabled)));
    setOpen(true);
  }, [computePosition, disabled, options, value]);

  const closeMenu = useCallback((refocus = false) => {
    setOpen(false);
    setQuery("");
    if (refocus) buttonRef.current?.focus();
  }, []);

  function choose(option: SelectOption) {
    if (option.disabled) return;
    onChange(option.value);
    closeMenu(true);
  }

  function moveActive(direction: 1 | -1) {
    if (filtered.length === 0) return;
    const start = activeIndex >= 0 && activeIndex < filtered.length ? activeIndex : 0;
    for (let step = 1; step <= filtered.length; step += 1) {
      const index = (start + direction * step + filtered.length) % filtered.length;
      if (!filtered[index]?.disabled) {
        setActiveIndex(index);
        return;
      }
    }
  }

  function pickActive() {
    const option = filtered[activeIndex];
    if (option && !option.disabled) choose(option);
  }

  // Outside click, scroll & resize handling while open — listeners only, no synchronous state in effects.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || buttonRef.current?.contains(target)) return;
      setOpen(false);
      setQuery("");
    };
    const onViewportChange = () => computePosition();
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown, { passive: true });
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("scroll", onViewportChange, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange, true);
    };
  }, [open, computePosition]);

  // Keep the highlighted option visible and focus the search box for long lists when opened.
  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => {
      if (isSearchable) searchRef.current?.focus({ preventScroll: true });
      const active = listRef.current?.querySelector<HTMLElement>('[data-active="true"]');
      active?.scrollIntoView({ block: "nearest" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open, activeIndex, query, isSearchable]);

  function onTriggerKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;
    if (!open && (event.key === "Enter" || event.key === " " || event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      openMenu();
      return;
    }
    if (!open) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (isSearchable) searchRef.current?.focus({ preventScroll: true });
      else moveActive(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (isSearchable) searchRef.current?.focus({ preventScroll: true });
      else moveActive(-1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pickActive();
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(true);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  }

  function onSearchKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveActive(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(-1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      pickActive();
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  }

  const activeOption = filtered[activeIndex];
  const activeOptionId = open && activeOption ? `${listboxId}-opt-${activeIndex}` : undefined;

  const menu =
    open && position
      ? createPortal(
          <div
            ref={menuRef}
            className={cn(
              "animate-menu-in fixed z-[130] overflow-hidden rounded-[18px] border border-line/80 bg-white/95 p-1.5 shadow-[0_28px_70px_-24px_rgba(18,18,18,0.5)] backdrop-blur-xl",
              position.placement === "top" ? "origin-bottom" : "origin-top",
              menuClassName
            )}
            style={{
              left: position.left,
              top: position.top,
              bottom: position.bottom,
              width: position.width,
            }}
          >
            {isSearchable ? (
              <div className="relative mb-1.5">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={onSearchKeyDown}
                  placeholder="Search options…"
                  aria-label="Search options"
                  className="h-9 w-full rounded-xl bg-[#f5eee4] pl-8 pr-8 text-xs font-medium text-ink outline-none transition-colors placeholder:font-normal placeholder:text-muted focus:bg-[#efe4d5]"
                />
                {query ? (
                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      setQuery("");
                      setActiveIndex(0);
                      searchRef.current?.focus();
                    }}
                    aria-label="Clear option search"
                    className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted transition hover:bg-paper hover:text-ink"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            ) : null}

            <div
              ref={listRef}
              id={listboxId}
              role="listbox"
              aria-label={ariaLabel}
              className="max-h-[260px] overflow-y-auto overscroll-contain"
            >
              {filtered.length === 0 ? (
                <div className="px-3 py-5 text-center text-xs text-muted">
                  No matches for &ldquo;{query.trim()}&rdquo;
                </div>
              ) : (
                filtered.map((option, index) => {
                  const isSelected = option.value === value;
                  const isActive = index === activeIndex;
                  return (
                    <div
                      key={option.value || `option-${index}`}
                      id={`${listboxId}-opt-${index}`}
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={option.disabled || undefined}
                      data-index={index}
                      data-active={isActive ? "true" : undefined}
                      onMouseEnter={() => {
                        if (!option.disabled) setActiveIndex(index);
                      }}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => choose(option)}
                      className={cn(
                        "flex cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-[13px] transition-colors duration-150",
                        option.disabled && "cursor-not-allowed opacity-40",
                        isActive && !option.disabled && !isSelected && "bg-paper",
                        isSelected && "bg-brand-soft/80 text-brand",
                        isActive && isSelected && "bg-brand-soft"
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        {option.leading ? <span className="flex shrink-0 items-center">{option.leading}</span> : null}
                        <span className="min-w-0">
                          <span className={cn("block truncate", isSelected ? "font-semibold" : "font-medium text-ink-soft")}>
                            {option.label}
                          </span>
                          {option.hint ? <span className="mt-0.5 block truncate text-[10.5px] text-muted">{option.hint}</span> : null}
                        </span>
                      </span>
                      {isSelected ? (
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                      ) : (
                        <span className="h-5 w-5 shrink-0" aria-hidden="true" />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className={cn("relative", className)}>
      <button
        ref={buttonRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-label={ariaLabel}
        aria-activedescendant={activeOptionId}
        disabled={disabled}
        onClick={() => (open ? closeMenu(false) : openMenu())}
        onKeyDown={onTriggerKeyDown}
        className={cn(
          "flex w-full items-center justify-between gap-2.5 text-left outline-none transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-55",
          VARIANT_CLASS[variant],
          open && variant !== "ghost" && "bg-[#efe4d5]",
          buttonClassName
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          {icon ? <span className="flex shrink-0 items-center text-muted">{icon}</span> : null}
          {selected?.leading && renderValue === undefined ? <span className="flex shrink-0 items-center">{selected.leading}</span> : null}
          <span className="truncate">
            {selected ? (renderValue ? renderValue(selected) : selected.label) : <span className="font-normal text-muted">{placeholder}</span>}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-muted transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            open && "rotate-180 text-brand"
          )}
        />
      </button>
      {menu}
    </div>
  );
}
