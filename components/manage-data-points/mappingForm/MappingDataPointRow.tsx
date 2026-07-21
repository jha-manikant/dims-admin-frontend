"use client";

import FormCheckbox from "@/components/common/form/FormCheckbox";
import FormComboBox from "@/components/common/form/FormComboBox";
import FormInput from "@/components/common/form/FormInput";
import IconButton from "@/components/common/IconButton";
import { MappingFormValues } from "@/lib/dims/mappings";
import { useDropdownDefinitions } from "@/lib/dims/useDropdownLookups";
import { Trash2 } from "lucide-react";
import { useMemo } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";

interface MappingDataPointRowProps {
  pageIndex: number;
  dpIndex: number;
  onRemove: () => void;
  canRemove: boolean;
  disabled?: boolean;
}

/**
 * A single data-point row: legible name, DB column, the mandatory / dropdown
 * flags, and — only when it's a dropdown — a searchable reference picker fed by
 * the DIMS dropdown catalog. On select it stores the full {@link DropdownRef}
 * snapshot (opaque id + module/label), not a bare key.
 */
export default function MappingDataPointRow({
  pageIndex,
  dpIndex,
  onRemove,
  canRemove,
  disabled,
}: MappingDataPointRowProps) {
  const {
    control,
    setValue,
    formState: { errors },
  } = useFormContext<MappingFormValues>();

  const base = `pages.${pageIndex}.dataPoints.${dpIndex}` as const;
  const isDropdown = useWatch({ control, name: `${base}.isDropdown` });
  const dpErrors = errors.pages?.[pageIndex]?.dataPoints?.[dpIndex];
  const dropdownError = dpErrors?.dropdown as { message?: string } | undefined;

  const { data: definitions = [] } = useDropdownDefinitions();
  const dropdownOptions = useMemo(
    () =>
      definitions.map((d) => ({
        value: d.dropdownId,
        label: `${d.moduleName} — ${d.label}`,
      })),
    [definitions]
  );

  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Controller
          control={control}
          name={`${base}.legibleName`}
          rules={{ required: "Data point name is required" }}
          render={({ field }) => (
            <FormInput
              label="Data Point Name"
              required
              placeholder="e.g. First Name"
              disabled={disabled}
              error={dpErrors?.legibleName?.message}
              {...field}
            />
          )}
        />

        <Controller
          control={control}
          name={`${base}.dbColumnName`}
          rules={{ required: "DB column name is required" }}
          render={({ field }) => (
            <FormInput
              label="DB Column Name"
              required
              placeholder="e.g. first_name"
              disabled={disabled}
              error={dpErrors?.dbColumnName?.message}
              {...field}
            />
          )}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-6">
        <Controller
          control={control}
          name={`${base}.mandatory`}
          render={({ field }) => (
            <FormCheckbox
              label="Mandatory"
              checked={field.value}
              onCheckedChange={field.onChange}
              disabled={disabled}
            />
          )}
        />

        <Controller
          control={control}
          name={`${base}.isDropdown`}
          render={({ field }) => (
            <FormCheckbox
              label="Dropdown field"
              checked={field.value}
              onCheckedChange={(checked) => {
                field.onChange(checked);
                // Drop a stale reference when it's no longer a dropdown.
                if (!checked) setValue(`${base}.dropdown`, undefined);
              }}
              disabled={disabled}
            />
          )}
        />

        {!disabled && canRemove && (
          <div className="ml-auto">
            <IconButton
              icon={Trash2}
              iconSize={16}
              color="red"
              onClick={onRemove}
              aria-label="Remove data point"
              tooltip="Remove data point"
            />
          </div>
        )}
      </div>

      {isDropdown && (
        <div className="mt-4">
          <Controller
            control={control}
            name={`${base}.dropdown`}
            rules={{
              validate: (value) =>
                value?.dropdownId ? true : "Dropdown reference is required",
            }}
            render={({ field }) => (
              <FormComboBox
                label="Dropdown Reference"
                required
                value={field.value?.dropdownId ?? ""}
                onValueChange={(dropdownId) => {
                  if (!dropdownId) {
                    field.onChange(undefined);
                    return;
                  }
                  const def = definitions.find(
                    (d) => d.dropdownId === dropdownId
                  );
                  field.onChange(
                    def
                      ? {
                          dropdownId: def.dropdownId,
                          moduleId: def.moduleId,
                          moduleName: def.moduleName,
                          dropdownKey: def.dropdownKey,
                          label: def.label,
                          capturedAt: new Date().toISOString(),
                        }
                      : undefined
                  );
                }}
                options={dropdownOptions}
                placeholder="Select a dropdown"
                searchPlaceholder="Search dropdowns…"
                emptyMessage="No dropdowns found"
                disabled={disabled}
                error={dropdownError?.message}
              />
            )}
          />
        </div>
      )}
    </div>
  );
}
