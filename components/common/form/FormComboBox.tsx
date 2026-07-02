"use client";

import { cn } from "@/lib/utils";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { Check, ChevronDown, Search, X } from "lucide-react";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

interface Option {
  label: string;
  value: string;
}

interface FormComboBoxProps {
  label?: string;
  options: Option[];
  value?: string;
  onValueChange: (value: string) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
  /** Placeholder for the search input inside the dropdown. */
  searchPlaceholder?: string;
  /** Shown when the search matches no options. */
  emptyMessage?: string;
  disabled?: boolean;
  triggerClassName?: string;
}

/**
 * A searchable single-select (combobox). API-compatible with {@link FormSelect}
 * (same props plus `searchPlaceholder`/`emptyMessage`), so it drops in wherever a
 * `FormSelect` is used but the option list is long enough to warrant filtering.
 *
 * Built on Radix Popover for portalling, positioning and focus management; the
 * option list is a keyboard-navigable listbox (Arrow keys, Enter, Escape) with
 * case-insensitive substring filtering.
 */
export default function FormComboBox({
  label,
  options,
  value,
  onValueChange,
  error,
  required,
  placeholder = "Select",
  searchPlaceholder = "Search…",
  emptyMessage = "No results found",
  disabled,
  triggerClassName,
}: FormComboBoxProps) {
  const id = useId();
  const listboxId = `${id}-listbox`;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const selectedLabel = useMemo(
    () => options.find((o) => o.value === value)?.label,
    [options, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  // Derive (don't store) the highlighted index clamped to the current results,
  // so a shrinking list can never point past the end. -1 means "no options".
  const activeOption = filtered.length
    ? Math.min(Math.max(activeIndex, 0), filtered.length - 1)
    : -1;

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Scroll the active option into view when navigating with the keyboard.
  const activeOptionRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (open) activeOptionRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeOption, open]);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) {
      // Start the highlight on the current selection (or the top of the list).
      const selectedIdx = filtered.findIndex((o) => o.value === value);
      setActiveIndex(selectedIdx >= 0 ? selectedIdx : 0);
    } else {
      setQuery("");
    }
  };

  const commit = (option: Option) => {
    onValueChange(option.value);
    setOpen(false);
    setQuery("");
  };

  const handleClear = () => onValueChange("");

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex(Math.min(activeOption + 1, filtered.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex(Math.max(activeOption - 1, 0));
        break;
      case "Enter":
        e.preventDefault();
        if (filtered[activeOption]) commit(filtered[activeOption]);
        break;
      case "Home":
        e.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        e.preventDefault();
        setActiveIndex(filtered.length - 1);
        break;
    }
  };

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label
          htmlFor={id}
          className={cn(
            "text-sm font-medium",
            disabled ? "text-gray-400" : "text-gray-700"
          )}
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <PopoverPrimitive.Root open={open} onOpenChange={handleOpenChange}>
        <PopoverPrimitive.Trigger asChild>
          <button
            type="button"
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-controls={listboxId}
            disabled={disabled}
            className={cn(
              "flex h-10 w-full items-center gap-1 rounded-md border bg-background px-3 py-2 text-sm outline-none data-[state=open]:ring-1 disabled:cursor-not-allowed disabled:opacity-50",
              error
                ? "border-red-500 data-[state=open]:border-red-500 data-[state=open]:ring-red-500"
                : "border-input data-[state=open]:border-dims-primary data-[state=open]:ring-dims-primary",
              disabled && "bg-gray-50",
              triggerClassName
            )}
          >
            <span
              className={cn(
                "flex-1 truncate text-left",
                !selectedLabel && "text-muted-foreground"
              )}
            >
              {selectedLabel ?? placeholder}
            </span>

            {value && !disabled && (
              <span
                role="button"
                aria-label="Clear selection"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  handleClear();
                }}
                className="shrink-0 rounded-sm p-0.5 text-gray-400 hover:text-gray-600"
              >
                <X className="h-3.5 w-3.5" />
              </span>
            )}

            <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
          </button>
        </PopoverPrimitive.Trigger>

        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            align="start"
            sideOffset={4}
            className="z-50 w-(--radix-popover-trigger-width) overflow-hidden rounded-md border bg-white text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
            // Keep focus on the search field so typing filters immediately.
            onOpenAutoFocus={(e) => {
              e.preventDefault();
              searchInputRef.current?.focus();
            }}
          >
            <div className="flex items-center gap-2 border-b px-3">
              <Search className="h-4 w-4 shrink-0 text-gray-400" />
              <input
                ref={searchInputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder={searchPlaceholder}
                aria-controls={listboxId}
                aria-activedescendant={
                  filtered[activeOption]
                    ? `${listboxId}-opt-${activeOption}`
                    : undefined
                }
                className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>

            <ul
              id={listboxId}
              role="listbox"
              className="max-h-60 overflow-y-auto p-1"
            >
              {filtered.length === 0 ? (
                <li className="px-3 py-6 text-center text-sm text-gray-500">
                  {emptyMessage}
                </li>
              ) : (
                filtered.map((option, index) => {
                  const isSelected = option.value === value;
                  const isActive = index === activeOption;
                  return (
                    <li
                      key={option.value}
                      id={`${listboxId}-opt-${index}`}
                      ref={isActive ? activeOptionRef : undefined}
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => commit(option)}
                      onPointerMove={() => setActiveIndex(index)}
                      className={cn(
                        "relative flex cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm",
                        isActive && "bg-dims-primary-tint text-dims-primary"
                      )}
                    >
                      {isSelected && (
                        <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                          <Check className="h-4 w-4" />
                        </span>
                      )}
                      <span className="truncate">{option.label}</span>
                    </li>
                  );
                })
              )}
            </ul>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>

      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}
