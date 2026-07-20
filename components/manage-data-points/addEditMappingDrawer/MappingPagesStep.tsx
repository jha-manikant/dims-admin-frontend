"use client";

import { Button } from "@/components/ui/button";
import { emptyPage, MappingFormValues } from "@/lib/dims/mappings";
import { Plus } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";
import MappingPageCard from "./MappingPageCard";

interface MappingPagesStepProps {
  disabled?: boolean;
}

/** Step 2: a dynamic list of pages, each owning its own data-point rows. */
export default function MappingPagesStep({ disabled }: MappingPagesStepProps) {
  const { control } = useFormContext<MappingFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "pages" });

  return (
    <div className="flex flex-col gap-4">
      {fields.map((pageField, index) => (
        <MappingPageCard
          key={pageField.id}
          pageIndex={index}
          onRemove={() => remove(index)}
          canRemove={fields.length > 1}
          disabled={disabled}
        />
      ))}

      {fields.length === 0 && (
        <p className="text-sm text-red-500">Add at least one page.</p>
      )}

      {!disabled && (
        <div>
          <Button
            type="button"
            variant="outline"
            onClick={() => append(emptyPage())}
          >
            <Plus />
            Add Page
          </Button>
        </div>
      )}
    </div>
  );
}
