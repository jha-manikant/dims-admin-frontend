"use client";

import FormComboBox from "@/components/common/form/FormComboBox";
import FormInput from "@/components/common/form/FormInput";
import FormSelect from "@/components/common/form/FormSelect";
import { Button } from "@/components/ui/button";
import { TemplateDetailsFormValues } from "@/components/data-transfer-template/dataTransferTemplateUtils";
import StepCard from "@/components/data-transfer-template/steps/StepCard";
import {
  useDocketSelect,
  useEntitySelect,
  withSelectedFallback,
} from "@/lib/dims/useCaseManagementLookups";
import { ArrowRight } from "lucide-react";
import { Controller, useForm } from "react-hook-form";

const FORM_ID = "template-details-form";

interface TemplateDetailsStepProps {
  onNext: (values: TemplateDetailsFormValues) => void;
  defaultValues?: TemplateDetailsFormValues | null;
  /**
   * True when editing a template saved before Entity existed, so the field is
   * blank through no fault of the user. Explains why they're being asked.
   */
  showMissingEntityNotice?: boolean;
}

/**
 * Step 1 of the Create Template wizard. Owns its own react-hook-form instance;
 * required-field rules enforce that the user cannot advance until Template Name
 * and Docket Type are filled, after which `onNext` receives the values.
 *
 * Entity and Docket Type options come from the external DIMS Case Management
 * API (`GetGlobalEntityList` / `GetDockets`). Both are required: the backend
 * rejects a create/update without an `entityId`.
 */
export default function TemplateDetailsStep({
  onNext,
  defaultValues,
  showMissingEntityNotice = false,
}: TemplateDetailsStepProps) {
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<TemplateDetailsFormValues>({
    defaultValues: {
      templateName: defaultValues?.templateName ?? "",
      entityId: defaultValues?.entityId ?? "",
      entityName: defaultValues?.entityName ?? "",
      docketType: defaultValues?.docketType ?? "",
      docketName: defaultValues?.docketName ?? "",
    },
  });

  // Entities and dockets come from the external Case Management service, so
  // surface its loading/failure states rather than showing an empty dropdown.
  const entity = useEntitySelect();
  const docket = useDocketSelect();
  // Keep an already-saved docket/entity visible even if it isn't in the live
  // list (a retired docket, a record predating the API, or a failed lookup).
  const docketOptions = withSelectedFallback(
    docket.options,
    defaultValues?.docketType,
    defaultValues?.docketName
  );
  const entityOptions = withSelectedFallback(
    entity.options,
    defaultValues?.entityId,
    defaultValues?.entityName
  );

  return (
    <StepCard
      title="Step 1: Template Details"
      subtitle="Enter template name, then select the docket type."
    >
      <form
        id={FORM_ID}
        onSubmit={handleSubmit(onNext)}
        className="flex flex-col gap-6"
      >
        {showMissingEntityNotice && (
          <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
            This template was created before Entity was added — choose one to
            continue.
          </p>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <Controller
            control={control}
            name="templateName"
            rules={{ required: "Template Name is required" }}
            render={({ field }) => (
              <FormInput
                label="Template Name"
                required
                placeholder="Enter template name"
                error={errors.templateName?.message}
                {...field}
              />
            )}
          />

          <Controller
            control={control}
            name="entityId"
            rules={{ required: "Entity is required" }}
            render={({ field }) => (
              // Plain select: only a handful of entities, so a search box would
              // add friction rather than remove it.
              <FormSelect
                label="Entity"
                required
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value);
                  setValue(
                    "entityName",
                    entityOptions.find((o) => o.value === value)?.label ?? ""
                  );
                }}
                options={entityOptions}
                placeholder={entity.placeholder}
                disabled={entity.disabled}
                error={errors.entityId?.message ?? entity.error}
              />
            )}
          />

          <Controller
            control={control}
            name="docketType"
            rules={{ required: "Docket Type is required" }}
            render={({ field }) => (
              // Searchable: the docket list is long (30+ courts and modules).
              <FormComboBox
                label="Docket Type"
                required
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value);
                  // `docketType` stores the docket id; keep the name alongside
                  // it so the Template List can display it without a lookup.
                  setValue(
                    "docketName",
                    docketOptions.find((o) => o.value === value)?.label ?? ""
                  );
                }}
                options={docketOptions}
                placeholder={docket.placeholder}
                searchPlaceholder="Search dockets…"
                emptyMessage="No dockets match your search"
                disabled={docket.disabled}
                error={errors.docketType?.message ?? docket.error}
              />
            )}
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" form={FORM_ID}>
            Next
            <ArrowRight />
          </Button>
        </div>
      </form>
    </StepCard>
  );
}
