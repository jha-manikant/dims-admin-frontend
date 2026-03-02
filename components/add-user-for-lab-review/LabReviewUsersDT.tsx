import {
  createLabReviewUsersColumns,
  handleAddLabReviewUser,
  labReveiwUsersDummyData,
} from "@/helpers/addUserForLabReviewHelper";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { DataTable } from "../common/data-table/DataTable";
import { Button } from "../ui/button";
import { Typography } from "../ui/typography";

function LabReviewUsersDT() {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortColumn, setSortColumn] = useState<string | undefined>();
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(
    null
  );

  const handleSort = (columnKey: string, direction: "asc" | "desc" | null) => {
    setSortColumn(columnKey);
    setSortDirection(direction);
  };

  const handleRowAction = (row: unknown, action: string) => {
    console.log("Action:", action, "on row:", row);
  };

  const TopActionButtons = [
    {
      key: "add-journal",
      icon: PlusIcon,
      label: "Add Journal",
      onClick: () => {
        alert("Add Journal");
      },
    },
  ];

  return (
    <div>
      <DataTable
        title={`${labReveiwUsersDummyData.length} Users found`}
        selectedItemName="Documents"
        columns={createLabReviewUsersColumns(handleAddLabReviewUser)}
        data={labReveiwUsersDummyData}
        showActions={false}
        onSort={handleSort}
        sortColumn={sortColumn}
        showCheckbox={false}
        sortDirection={sortDirection}
        onRowAction={handleRowAction}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        totalItems={labReveiwUsersDummyData.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
        onSearch={() => {}}
        actionTop={TopActionButtons.map((button) => {
          const IconComponent = button.icon;
          return (
            <Button
              key={button.key}
              variant="default"
              className="bg-transparent border-[1.5px] border-secondary text-primary h-7 py-1"
              size="sm"
              onClick={button.onClick}
            >
              {IconComponent && (
                <IconComponent height={20} width={20} color="#0D1B36" />
              )}
              <Typography size="xs" weight="semibold" color="primary">
                {button.label}
              </Typography>
            </Button>
          );
        })}
      />
    </div>
  );
}

export default LabReviewUsersDT;
