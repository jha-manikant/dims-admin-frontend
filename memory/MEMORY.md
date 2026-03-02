# DIMS Admin Frontend - Project Memory

## Project Overview
- Next.js frontend with Tailwind v4 + shadcn/ui
- Working dir: `/home/propelius/Desktop/manikants-projects-dir/dims-admin/frontend`

## Design Tokens (globals.css)
- `--dims-primary`: `#2FC1AF` (teal) — the brand primary colour
- `--dims-bg-light`: `#FFFFFF`
- `--dims-bg-dark`: `#0D1B36`
- `--dims-neutral`: `#F4F6F8`
- In Tailwind: use `bg-dims-primary`, `text-dims-primary`, etc.

## UI Component Defaults (components/ui/)
- **button.tsx**: `default` variant → `bg-dims-primary text-white hover:bg-dims-primary/90`
- **badge.tsx**: `default` variant → `bg-dims-primary text-white hover:bg-dims-primary/80`
- **input.tsx**: focus ring → `focus-visible:ring-dims-primary focus-visible:border-dims-primary`
- **checkbox.tsx**: accent/ring → `text-dims-primary focus:ring-dims-primary accent-dims-primary`
- **select.tsx**: focus ring → `focus:ring-dims-primary focus:border-dims-primary`

## DataTable Component Architecture
Location: `components/common/data-table/`

### File Structure (after refactor)
- `DataTable.tsx` — thin orchestrator (~260 lines), wires all hooks into sub-components
- `DataTableToolbar.tsx` — title, actionTop/Bottom, column selector, filter button, participant badges
- `TableHeader.tsx` — header row (bg: `#F4F6F8`, text: dark primary)
- `TableBody.tsx` — body rows
- `TablePagination.tsx` — pagination controls
- `TableSkeleton.tsx` — loading skeleton (re-exports SkeletonBar)
- `ColumnSelector.tsx` — column visibility popover
- `FilterDropDown.tsx` — filter sidebar panel
- `ParticipantFilterBadges.tsx` — selected participant badges
- `types.ts` — all shared TypeScript interfaces
- **Extracted subcomponents:**
  - `HeaderCheckbox.tsx` — select-all checkbox with indeterminate state
  - `ExpandedRowContent.tsx` — expanded row nested table
  - `SkeletonBar.tsx` — single shimmer skeleton bar
  - `TableTag.tsx` — tag with dot colour and count
  - `dataTableUtils.ts` — `getParticipantName`, `getColumnHeaderName` helpers
- **Hooks (`hooks/` subfolder):**
  - `useColumnResize.ts` — columnWidths state + handleColumnWidthChange
  - `useExpandedRows.ts` — expanded rows (controlled/uncontrolled)
  - `usePinnedColumns.ts` — pinnedState, pinnedOrder, handleTogglePin
  - `useColumnVisibility.ts` — visibleColumns + localStorage persistence
  - `useColumnLayout.ts` — reorderedColumns, columnsForDisplay, leftOffsets, rightOffsets
  - `usePagination.ts` — page/itemsPerPage state, paginatedData, resetPage
  - `useColumnSearch.ts` — columnSearch state, debounced text search, date search
  - `useRowSelection.ts` — selectedRows, selectAll, selectedParticipants, context sync
- **Shared utils:** `utils/columnWidth.ts` — `parseWidth`, `getColumnWidth`, `getColumnWidthString`

### Circular Dep Resolution (useColumnSearch ↔ usePagination)
`resetPageRef = useRef(() => {})` in DataTable; passed as `() => resetPageRef.current()` to `useColumnSearch`; wired via `useLayoutEffect` after `usePagination` returns `resetPage`.

## Key Patterns
- Pinned columns use sticky positioning with left/right offset Maps
- Column widths persisted in state; visible columns in localStorage (keyed by table title)
- Text search debounced 500ms; date search fires immediately
- `SelectedParticipantsContext` tracks globally selected rows
