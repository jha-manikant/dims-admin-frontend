"use client";

import FormComboBox from "@/components/common/form/FormComboBox";
import FormInput from "@/components/common/form/FormInput";
import FormSelect from "@/components/common/form/FormSelect";
import { Button } from "@/components/ui/button";
import { TemplateDetailsFormValues } from "@/components/data-transfer-template/dataTransferTemplateUtils";
import {
  useGlobalEntities,
  useProgramsByEntity,
} from "@/components/data-transfer-template/hooks/useSurveyLookups";
import StepCard from "@/components/data-transfer-template/steps/StepCard";
import { ArrowRight } from "lucide-react";
import { useMemo } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

const FORM_ID = "template-details-form";

interface TemplateDetailsStepProps {
  onNext: (values: TemplateDetailsFormValues) => void;
  defaultValues?: TemplateDetailsFormValues | null;
}

/**
 * Step 1 of the Create Template wizard. Owns its own react-hook-form instance;
 * required-field rules enforce that the user cannot advance until Template Name,
 * Entity and Docket Type are filled, after which `onNext` receives the values.
 *
 * Entity options come from the Survey Management API; Docket Type options are the
 * programs for the selected entity (a dependent fetch that resets when the entity
 * changes). Both selects surface their own loading / error / empty states.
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
      entityId: defaultValues?.entityId ?? "",
      entityName: defaultValues?.entityName ?? "",
      docketType: defaultValues?.docketType ?? "",
      docketName: defaultValues?.docketName ?? "",
    },
  });

  const entityId = useWatch({ control, name: "entityId" });

  const entitiesQuery = useGlobalEntities();
  const programsQuery = useProgramsByEntity(entityId);

  const entityOptions = useMemo(
    () =>
      (entitiesQuery.data ?? []).map((e) => ({ value: e.id, label: e.name })),
    [entitiesQuery.data]
  );
  const programOptions = useMemo(
    () =>
      (programsQuery.data ?? []).map((p) => ({ value: p.id, label: p.name })),
    [programsQuery.data]
  );

  return (
    <StepCard
      title="Step 1: Template Details"
      subtitle="Enter template name, then select the entity and docket type."
    >
      <form
        id={FORM_ID}
        onSubmit={handleSubmit(onNext)}
        className="flex flex-col gap-6"
      >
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
              <LookupSelect
                label="Entity"
                required
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value);
                  setValue(
                    "entityName",
                    entityOptions.find((o) => o.value === value)?.label ?? ""
                  );
                  // The docket list belongs to the previous entity — clear it.
                  setValue("docketType", "");
                  setValue("docketName", "");
                }}
                options={entityOptions}
                isLoading={entitiesQuery.isLoading}
                isError={entitiesQuery.isError}
                onRetry={() => entitiesQuery.refetch()}
                validationError={errors.entityId?.message}
                placeholder="Select entity"
                loadingPlaceholder="Loading entities…"
                emptyPlaceholder="No entities available"
              />
            )}
          />

          <Controller
            control={control}
            name="docketType"
            rules={{ required: "Docket Type is required" }}
            render={({ field }) => (
              <LookupSelect
                label="Docket Type"
                required
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value);
                  setValue(
                    "docketName",
                    programOptions.find((o) => o.value === value)?.label ?? ""
                  );
                }}
                options={programOptions}
                searchable
                // Only reflect the programs query once an entity is chosen.
                isLoading={!!entityId && programsQuery.isLoading}
                isError={!!entityId && programsQuery.isError}
                onRetry={() => programsQuery.refetch()}
                validationError={errors.docketType?.message}
                disabled={!entityId}
                placeholder="Select docket type"
                disabledPlaceholder="Select an entity first"
                loadingPlaceholder="Loading docket types…"
                emptyPlaceholder="No docket types for this entity"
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

interface LookupSelectProps {
  label: string;
  required?: boolean;
  value: string;
  onValueChange: (value: string) => void;
  options: { label: string; value: string }[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  /** react-hook-form validation message (e.g. "Entity is required"). */
  validationError?: string;
  /** Externally disabled (e.g. docket before an entity is chosen). */
  disabled?: boolean;
  placeholder: string;
  disabledPlaceholder?: string;
  loadingPlaceholder: string;
  emptyPlaceholder: string;
  /** Render a searchable combobox instead of a plain select. */
  searchable?: boolean;
}

/**
 * An async-lookup select. Renders the right placeholder and disabled state for
 * each phase — externally disabled, loading, load error, empty, or ready — and
 * shows an inline Retry when the fetch fails. Set `searchable` to swap the plain
 * `FormSelect` for the filterable `FormComboBox`.
 */
function LookupSelect({
  label,
  required,
  value,
  onValueChange,
  options,
  isLoading,
  isError,
  onRetry,
  validationError,
  disabled = false,
  placeholder,
  disabledPlaceholder,
  loadingPlaceholder,
  emptyPlaceholder,
  searchable = false,
}: LookupSelectProps) {
  const isEmpty = !disabled && !isLoading && !isError && options.length === 0;

  const resolvedPlaceholder = disabled
    ? disabledPlaceholder ?? placeholder
    : isLoading
    ? loadingPlaceholder
    : isError
    ? "Couldn’t load options"
    : isEmpty
    ? emptyPlaceholder
    : placeholder;

  // Shared across both control types so every async state behaves identically.
  const controlProps = {
    label,
    required,
    placeholder: resolvedPlaceholder,
    options,
    value,
    onValueChange,
    disabled: disabled || isLoading || isError || isEmpty,
    // Suppress the required-field message while a load error owns the row.
    error: isError ? undefined : validationError,
  };

  return (
    <div className="flex flex-col gap-1">
      {searchable ? (
        <FormComboBox
          {...controlProps}
          searchPlaceholder={`Search ${label.toLowerCase()}…`}
        />
      ) : (
        <FormSelect {...controlProps} />
      )}

      {isError && (
        <span className="text-xs text-red-500">
          Couldn’t load {label.toLowerCase()}.{" "}
          <button
            type="button"
            onClick={onRetry}
            className="font-medium text-dims-primary hover:underline"
          >
            Retry
          </button>
        </span>
      )}
    </div>
  );
}
