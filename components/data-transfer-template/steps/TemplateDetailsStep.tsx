"use client";

import FormInput from "@/components/common/form/FormInput";
import FormSelect from "@/components/common/form/FormSelect";
import { Button } from "@/components/ui/button";
import { TemplateDetailsFormValues } from "@/components/data-transfer-template/dataTransferTemplateUtils";
import StepCard from "@/components/data-transfer-template/steps/StepCard";
import { DOCKET_OPTIONS, resolveDocketName } from "@/lib/dims/dockets";
import { ArrowRight } from "lucide-react";
import { Controller, useForm } from "react-hook-form";

const FORM_ID = "template-details-form";

interface TemplateDetailsStepProps {
  onNext: (values: TemplateDetailsFormValues) => void;
  defaultValues?: TemplateDetailsFormValues | null;
}

/**
 * Step 1 of the Create Template wizard. Owns its own react-hook-form instance;
 * required-field rules enforce that the user cannot advance until Template Name
 * and Docket Type are filled, after which `onNext` receives the values.
 *
 * Docket Type options are static for now ("Misdemeanor Probation") and will be
 * sourced from a docket API once it's available.
 */
export default function TemplateDetailsStep({
  onNext,
  defaultValues,
}: TemplateDetailsStepProps) {
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<TemplateDetailsFormValues>({
    defaultValues: {
      templateName: defaultValues?.templateName ?? "",
      docketType: defaultValues?.docketType ?? "",
      docketName: defaultValues?.docketName ?? "",
    },
  });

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
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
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
            name="docketType"
            rules={{ required: "Docket Type is required" }}
            render={({ field }) => (
              <FormSelect
                label="Docket Type"
                required
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value);
                  // Resolve the display name for the Template List. Trivial while
                  // the list is static; keeps the shape ready for the docket API.
                  setValue("docketName", resolveDocketName(value));
                }}
                options={DOCKET_OPTIONS}
                placeholder="Select docket type"
                error={errors.docketType?.message}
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
