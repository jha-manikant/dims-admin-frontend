import { Column } from "@/components/common/data-table/types";

export const handleAddAgencyProvider = () => {
  return null;
};

export const createManageAgencyProviderColumns = (): Column<unknown>[] => [
  {
    key: "agencyName",
    header: "Agency/Provider Name",
    sortable: true,
    searchable: true,
    minWidth: "250px",
  },
  {
    key: "email",
    header: "Email",
    sortable: true,
    searchable: true,
    minWidth: "250px",
  },
  {
    key: "phone",
    header: "Phone",
    sortable: true,
    searchable: true,
    minWidth: "180px",
  },
  {
    key: "courtName",
    header: "Court Name",
    sortable: true,
    searchable: true,
    minWidth: "300px",
  },
  {
    key: "isMat",
    header: "Is MAT",
    sortable: true,
    searchable: false,
    minWidth: "100px",
  },
];

export const manageAgencyProviderDummyData = [
  {
    agencyName: "HRDA",
    email: "hrda@test.com",
    phone: "(505) 753-8933",
    courtName: "1st JD Adult Treatment Court - Rio Arriba, NM",
    isMat: "No",
  },
  {
    agencyName: "SFMC",
    email: "sfmc@test.com",
    phone: "(505) 983-6158",
    courtName: "1st JD Adult Treatment Court - Rio Arriba, NM",
    isMat: "Yes",
  },
];
