"use client";

import { CollapsibleSection } from "@/components/common/CollapsibleSection";
import FormInput from "@/components/common/form/FormInput";
import IconButton from "@/components/common/IconButton";
import { Button } from "@/components/ui/button";
import { emptyDataPoint, MappingFormValues } from "@/lib/dims/mappings";
import { Plus, Trash2 } from "lucide-react";
import {
  Controller,
  useFieldArray,
  useFormContext,
  useWatch,
} from "react-hook-form";
import MappingDataPointRow from "./MappingDataPointRow";

interface MappingPageCardProps {
  pageIndex: number;
  onRemove: () => void;
  canRemove: boolean;
  disabled?: boolean;
}

/**
 * One page within the mapping: a collapsible card with the page-name field and a
 * dynamic list of data-point rows (nested field array). Add/remove of rows is
 * hidden in view mode.
 */
export default function MappingPageCard({
  pageIndex,
  onRemove,
  canRemove,
  disabled,
}: MappingPageCardProps) {
  const {
    control,
    formState: { errors },
  } = useFormContext<MappingFormValues>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: `pages.${pageIndex}.dataPoints`,
  });

  const pageName = useWatch({ control, name: `pages.${pageIndex}.pageName` });
  const pageErrors = errors.pages?.[pageIndex];

  return (
    <CollapsibleSection
      defaultOpen
      title={pageName?.trim() || `Page ${pageIndex + 1}`}
      headerRight={
        <span className="flex items-center gap-3">
          <span className="text-xs text-gray-500">
            {fields.length} data point{fields.length === 1 ? "" : "s"}
          </span>
          {!disabled && canRemove && (
            <span onClick={(e) => e.stopPropagation()}>
              <IconButton
                icon={Trash2}
                iconSize={16}
                color="red"
                onClick={onRemove}
                aria-label="Remove page"
                tooltip="Remove page"
              />
            </span>
          )}
        </span>
      }
      bodyClassName="flex flex-col gap-4 p-4"
    >
      <Controller
        control={control}
        name={`pages.${pageIndex}.pageName`}
        rules={{ required: "Page name is required" }}
        render={({ field }) => (
          <FormInput
            label="Page Name"
            required
            placeholder="e.g. Participant Profile"
            disabled={disabled}
            error={pageErrors?.pageName?.message}
            {...field}
          />
        )}
      />

      <div className="flex flex-col gap-3">
        {fields.map((dpField, dpIndex) => (
          <MappingDataPointRow
            key={dpField.id}
            pageIndex={pageIndex}
            dpIndex={dpIndex}
            onRemove={() => remove(dpIndex)}
            canRemove={fields.length > 1}
            disabled={disabled}
          />
        ))}

        {fields.length === 0 && (
          <p className="text-sm text-red-500">Add at least one data point.</p>
        )}
      </div>

      {!disabled && (
        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append(emptyDataPoint())}
          >
            <Plus />
            Add Data Point
          </Button>
        </div>
      )}
    </CollapsibleSection>
  );
}
