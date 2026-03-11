"use client";

import { cn } from "@/lib/utils";
import { Filter } from "lucide-react";
import React from "react";
import IconButton from "../IconButton";
import { Typography } from "../../ui/typography";
import { ColumnSelector } from "./ColumnSelector";
import ParticipantFilterBadges from "./ParticipantFilterBadges";
import { SkeletonBar } from "./SkeletonBar";
import { Column } from "./types";
import { AppliedFilter } from "./FilterDropDown";

export interface DataTableToolbarProps<T> {
  displayTitle: string | undefined;
  actionTop?: React.ReactNode[];
  actionBottom?: React.ReactNode[] | React.ReactNode;
  isLoading: boolean;
  isEmpty: boolean;
  columns: Column<T>[];
  visibleColumns: Set<string>;
  onColumnVisibilityToggle: (columnKey: string, isVisible: boolean) => void;
  onFilter?: () => void;
  showFilterDrawer: boolean;
  onToggleFilterDrawer: () => void;
  appliedFilters: AppliedFilter[];
  selectedParticipants: Array<{ id: string | number; name: string }>;
  showParticipantNames: boolean;
  onRemoveParticipant: (id: string | number) => void;
}

export function DataTableToolbar<T extends Record<string, unknown>>({
  displayTitle,
  actionTop,
  actionBottom,
  isLoading,
  isEmpty,
  columns,
  visibleColumns,
  onColumnVisibilityToggle,
  onFilter,
  showFilterDrawer,
  onToggleFilterDrawer,
  appliedFilters,
  selectedParticipants,
  showParticipantNames,
  onRemoveParticipant,
}: DataTableToolbarProps<T>) {
  const showTopBar = !!(displayTitle || onFilter || actionTop || actionBottom);

  return (
    <>
      {showTopBar && (
        <div className="flex items-center justify-between gap-6 px-4 py-3">
          {displayTitle && (
            <Typography size="md" weight="semibold" color="default">
              {displayTitle}
            </Typography>
          )}
          {actionTop && (
            <div
              className={cn(
                "flex items-center gap-2",
                isEmpty && "pointer-events-none opacity-60"
              )}
            >
              {isLoading ? (
                Array.isArray(actionTop) ? (
                  actionTop.map((_, index) => (
                    <SkeletonBar className="h-8 w-24 rounded-md" key={index} />
                  ))
                ) : (
                  <SkeletonBar className="h-8 w-24 rounded-md" />
                )
              ) : Array.isArray(actionTop) ? (
                actionTop.map((action, index) => (
                  <div key={index}>{action}</div>
                ))
              ) : (
                <div>{actionTop}</div>
              )}
            </div>
          )}
          <div className="flex items-center gap-2 ml-auto">
            <ColumnSelector
              columns={columns}
              visibleColumns={visibleColumns}
              onColumnVisibilityToggle={onColumnVisibilityToggle}
              disabled={isLoading}
            />
            {onFilter && (
              <div className="relative">
                {isLoading ? (
                  <SkeletonBar className="h-9 w-9 rounded-full bg-gray" />
                ) : (
                  <IconButton
                    icon={Filter}
                    iconSize={20}
                    className={cn(
                      "relative flex items-center justify-center h-9 w-9 rounded-full bg-transparent transition-colors text-lg text-black hover:bg-white",
                      showFilterDrawer && "bg-white"
                    )}
                    onClick={onToggleFilterDrawer}
                    aria-label="Filter"
                  />
                )}
                {appliedFilters.length > 0 && (
                  <div className="absolute -top-1.5 -right-1.5 min-w-[16px] h-[16px] bg-secondary rounded-full border-2 border-white flex items-center justify-center">
                    <Typography
                      size="xxs"
                      weight="medium"
                      className="text-white text-[10px]"
                    >
                      {appliedFilters.length}
                    </Typography>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {selectedParticipants.length > 0 && showParticipantNames && (
        <div className="px-4 py-1">
          <ParticipantFilterBadges
            backgroundColor="bg-background"
            participants={selectedParticipants}
            onRemove={onRemoveParticipant}
          />
        </div>
      )}

      {actionBottom && (
        <div className="flex flex-wrap items-center px-4 py-3 gap-3">
          {isLoading ? (
            Array.isArray(actionBottom) ? (
              actionBottom.map((_, index) => (
                <SkeletonBar className="h-9 w-24 rounded-md" key={index} />
              ))
            ) : (
              <SkeletonBar className="h-9 w-24 rounded-md" />
            )
          ) : Array.isArray(actionBottom) ? (
            actionBottom.map((action, index) => (
              <div key={index}>{action}</div>
            ))
          ) : (
            actionBottom
          )}
        </div>
      )}
    </>
  );
}
