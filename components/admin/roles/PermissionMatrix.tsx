"use client";

import FormCheckbox from "@/components/common/form/FormCheckbox";
import type { PermissionCatalogItem } from "@/lib/api/types";
import { useMemo } from "react";

interface PermissionMatrixProps {
  permissions: PermissionCatalogItem[];
  selectedIds: Set<string>;
  onChange: (next: Set<string>) => void;
  disabled?: boolean;
}

export default function PermissionMatrix({
  permissions,
  selectedIds,
  onChange,
  disabled,
}: PermissionMatrixProps) {
  // Group the flat catalog by category for a readable checkbox matrix.
  const grouped = useMemo(() => {
    const map = new Map<string, PermissionCatalogItem[]>();
    for (const p of permissions) {
      const list = map.get(p.category) ?? [];
      list.push(p);
      map.set(p.category, list);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [permissions]);

  const toggle = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(next);
  };

  const toggleCategory = (items: PermissionCatalogItem[], checked: boolean) => {
    const next = new Set(selectedIds);
    for (const item of items) {
      if (checked) next.add(item.id);
      else next.delete(item.id);
    }
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-5">
      {grouped.map(([category, items]) => {
        const allChecked = items.every((i) => selectedIds.has(i.id));
        return (
          <div
            key={category}
            className="rounded-lg border border-gray-200 p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-sm font-semibold text-gray-900">
                {category}
              </h4>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => toggleCategory(items, !allChecked)}
                  className="text-xs font-medium text-dims-primary hover:underline"
                >
                  {allChecked ? "Clear all" : "Select all"}
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {items.map((perm) => (
                <FormCheckbox
                  key={perm.id}
                  label={perm.permissionKey}
                  checked={selectedIds.has(perm.id)}
                  onCheckedChange={() => toggle(perm.id)}
                  disabled={disabled}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
