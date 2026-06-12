"use client";

import NoAccessCard from "@/components/auth/NoAccessCard";
import PageHeader from "@/components/common/PageHeader";
import FormSelect from "@/components/common/form/FormSelect";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/contexts/AuthContext";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { Controller, useForm } from "react-hook-form";

interface TransferCoordinatorFormValues {
  courtAdmin: string;
}

const COURT_ADMIN_OPTIONS = [
  { label: "Admin One", value: "admin-one" },
  { label: "Admin Two", value: "admin-two" },
  { label: "Admin Three", value: "admin-three" },
];

function TransferCoordinatorPage() {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<TransferCoordinatorFormValues>({
    defaultValues: { courtAdmin: "" },
  });

  const canView = useHasPermission(PERMISSIONS.TreatmentCourtUsersView);
  const canTransfer = useHasPermission(PERMISSIONS.TreatmentCourtUsersTransfer);

  const onSubmit = (data: TransferCoordinatorFormValues) => {
    console.log("Transfer submitted:", data);
  };

  if (!canView) return <NoAccessCard />;

  return (
    <div>
      <PageHeader pageTitle="Transfer Court Admin" />

      <div className="border-t border-gray-200 pt-6">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="flex items-start gap-6">
            <span className="text-sm font-medium text-gray-700 pt-2.5 min-w-30">
              Court Admin
            </span>

            <div className="w-64">
              <Controller
                name="courtAdmin"
                control={control}
                rules={{ required: "Please select a Court Admin" }}
                render={({ field }) => (
                  <FormSelect
                    options={COURT_ADMIN_OPTIONS}
                    value={field.value}
                    onValueChange={field.onChange}
                    placeholder="Select"
                    error={errors.courtAdmin?.message}
                  />
                )}
              />
            </div>

            {canTransfer && (
              <Button type="submit" variant="default" className="mt-0.5">
                Transfer
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default TransferCoordinatorPage;
