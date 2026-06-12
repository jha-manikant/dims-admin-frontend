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

  // Per-category lookup: the View item's id (the prerequisite for the category)
  // and the full member list, used to enforce the View dependency on toggle.
  const categoryInfo = useMemo(() => {
    const map = new Map<
      string,
      { viewId: string | null; memberIds: string[] }
    >();
    for (const [category, items] of grouped) {
      const viewItem = items.find((i) => i.permissionKey.endsWith(".View"));
      map.set(category, {
        viewId: viewItem?.id ?? null,
        memberIds: items.map((i) => i.id),
      });
    }
    return map;
  }, [grouped]);

  const toggle = (item: PermissionCatalogItem) => {
    const next = new Set(selectedIds);
    const info = categoryInfo.get(item.category);
    const isView = item.permissionKey.endsWith(".View");

    if (next.has(item.id)) {
      next.delete(item.id);
      // Unchecking View clears every other action in the category — they all
      // require View as a prerequisite.
      if (isView && info) {
        for (const memberId of info.memberIds) next.delete(memberId);
      }
    } else {
      next.add(item.id);
      // Checking any non-View action auto-checks the category's View.
      if (!isView && info?.viewId) next.add(info.viewId);
    }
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
          <div key={category} className="rounded-lg border border-gray-200 p-4">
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
                  onCheckedChange={() => toggle(perm)}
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
