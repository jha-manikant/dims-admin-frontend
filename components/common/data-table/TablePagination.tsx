import { ChevronLeft, ChevronRight } from "lucide-react";
import { Typography } from "@/components/ui/typography";
import { TablePaginationProps } from "./types";
import IconButton from "@/components/common/IconButton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";

const DEFAULT_ITEMS_PER_PAGE_OPTIONS = [10, 20, 50, 100];

export function TablePagination({
  itemsPerPage,
  currentPage,
  totalItems,
  totalPages,
  onPageChange,
  onItemsPerPageChange,
  itemsPerPageOptions,
}: TablePaginationProps) {
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages && onPageChange) {
      onPageChange(newPage);
    }
  };

  const pageSizeOptions =
    itemsPerPageOptions && itemsPerPageOptions.length > 0
      ? itemsPerPageOptions
      : DEFAULT_ITEMS_PER_PAGE_OPTIONS;

  const safeTotalItems = Math.max(totalItems, 0);
  const startItem =
    safeTotalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endItem =
    safeTotalItems === 0
      ? 0
      : Math.min(currentPage * itemsPerPage, safeTotalItems);

  const displayValue = pageSizeOptions.includes(itemsPerPage)
    ? itemsPerPage
    : pageSizeOptions[0];

  return (
    <div className="px-4 py-3 bg-white rounded-b-lg flex flex-wrap gap-4 items-center justify-between">
      <div className="flex items-center gap-2">
        <Typography size="sm" color="default" weight="semibold">
          Items per page:
        </Typography>
        {onItemsPerPageChange ? (
          <Select
            value={String(displayValue)}
            onValueChange={(value) => onItemsPerPageChange(Number(value))}
          >
            <SelectTrigger className="h-7 w-[72px] border border-secondary rounded-lg font-semibold focus:ring-0 focus:ring-offset-0 focus:outline-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent
              side="bottom"
              position="popper"
              className="w-[72px] min-w-[72px] max-w-[72px] border-secondary rounded-lg shadow-lg bg-white z-[100]"
              sideOffset={6}
              collisionPadding={8}
            >
              {pageSizeOptions.map((option) => (
                <SelectItem
                  key={option}
                  value={String(option)}
                  className="rounded-lg py-2 pl-3 pr-3 text-sm font-semibold text-dims-text-dark cursor-pointer hover:bg-light-green focus:bg-light-green data-[highlighted]:bg-light-green data-[state=checked]:bg-light-green/90 [&>span:first-child]:!hidden"
                >
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <Typography size="sm" color="default" weight="semibold">
            {itemsPerPage}
          </Typography>
        )}
      </div>

      <div className="flex items-center">
        <Typography size="sm" color="default" weight="semibold">
          {safeTotalItems === 1
            ? `Item ${startItem} of ${totalItems}`
            : `Items ${startItem}-${endItem} of ${totalItems}`}
        </Typography>
      </div>

      <div className="flex items-center gap-2">
        <Typography size="sm" color="default" weight="semibold">
          Page {currentPage} of {totalPages}
        </Typography>
        <div className="flex items-center gap-1">
          <IconButton
            icon={ChevronLeft}
            iconSize={20}
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label="Previous page"
            className="border-2 border-secondary h-auto rounded-full p-1 hover:bg-light-green"
            iconClassName="font-bold"
          />
          <IconButton
            icon={ChevronRight}
            iconSize={20}
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label="Next page"
            className="border-2 border-secondary h-auto rounded-full p-1 hover:bg-light-green"
            iconClassName="font-bold"
          />
        </div>
      </div>
    </div>
  );
}
