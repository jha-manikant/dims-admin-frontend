"use client";
import PretrialProgramsDT from "@/components/manage-pretrial-probation-supervision-programs/PretrialProgramsDT";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

function ManagePretrialProbabtionSupervisionProgramsPage() {
  return (
    <div>
      <PageHeader
        pageTitle="Manage Pretrial/Probation/Supervision Programs"
        actions={[
          <Button
            variant="default"
            key="add-program"
            onClick={() => {
              alert("Add Program");
            }}
          >
            <PlusIcon />
            Add Program
          </Button>,
        ]}
      />
      <PretrialProgramsDT />
    </div>
  );
}

export default ManagePretrialProbabtionSupervisionProgramsPage;
