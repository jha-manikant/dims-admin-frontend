"use client";

import { DataTable } from "@/components/common/data-table/DataTable";
import FormTextarea from "@/components/common/form/FormTextarea";
import StatCard from "@/components/common/StatCard";
import { Button } from "@/components/ui/button";
import {
  ValidationError,
  ValidationResult,
} from "@/components/data-onboarding/steps/onboardingValidationUtils";
import { createValidationErrorColumns } from "@/components/data-onboarding/steps/validationErrorsUtils";
import StepCard from "@/components/data-transfer-template/steps/StepCard";
import {
  ArrowLeft,
  CheckCircle2,
  FileCheck2,
  FilePlus2,
  FileX2,
  Grid2x2X,
  RefreshCw,
} from "lucide-react";
import { useState } from "react";

interface ValidationStepProps {
  validation: ValidationResult;
  templateName: string;
  canSave: boolean;
  onBack: () => void;
  onRevalidate: () => void;
  onOverride: (errorIds: string[], reason: string) => void;
  onSave: () => void;
}

export default function ValidationStep({
  validation,
  templateName,
  canSave,
  onBack,
  onRevalidate,
  onOverride,
  onSave,
}: ValidationStepProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showOverridePanel, setShowOverridePanel] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string | undefined>();
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const { errors, summary } = validation;

  /**
   * The table lets any row be ticked, so already-overridden rows are filtered
   * out here — re-overriding them would be a no-op that inflates the count.
   */
  const handleRowSelect = (rows: Record<string, unknown>[]) => {
    const selectable = (rows as unknown as ValidationError[]).filter(
      (error) => error.status !== "overridden"
    );
    setSelectedIds(new Set(selectable.map((error) => error.id)));
  };

  const handleOpenOverride = () => {
    if (selectedIds.size === 0) return;
    setShowOverridePanel(true);
  };

  const handleCancelOverride = () => {
    setShowOverridePanel(false);
    setReason("");
    setReasonError(undefined);
  };

  const handleRevalidate = () => {
    setSelectedIds(new Set());
    handleCancelOverride();
    onRevalidate();
  };

  const handleConfirmOverride = () => {
    if (!reason.trim()) {
      setReasonError("A reason is required to override the selected errors.");
      return;
    }
    onOverride([...selectedIds], reason.trim());
    setSelectedIds(new Set());
    handleCancelOverride();
  };

  return (
    <div>
      <StepCard
        title="Step 2: Validation"
        subtitle={`Review uploaded files against ${templateName} and manage exceptions.`}
        headerRight={
          <div className="flex items-center gap-3">
            <Button onClick={onSave} disabled={!canSave}>
              Save
            </Button>
            <Button
              variant="outline"
              onClick={handleOpenOverride}
              disabled={selectedIds.size === 0}
            >
              Override Selected Errors
            </Button>
            <Button variant="outline" onClick={handleRevalidate}>
              <RefreshCw />
              Validate Again
            </Button>
          </div>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={FileCheck2}
            color="teal"
            label="Files Matched"
            value={summary.filesMatched}
          />
          <StatCard
            icon={FileX2}
            color="red"
            label="Template Files Missing"
            value={summary.templateFilesMissing}
          />
          <StatCard
            icon={FilePlus2}
            color="yellow"
            label="Additional Files Uploaded"
            value={summary.additionalFilesUploaded}
          />
          <StatCard
            icon={Grid2x2X}
            color="red"
            label="Column Mismatches"
            value={summary.columnMismatches}
          />
        </div>

        {errors.length === 0 ? (
          <div className="mt-6 flex flex-col items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-6 py-10 text-center">
            <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            <p className="text-sm font-semibold text-emerald-800">
              No validation errors found.
            </p>
            <p className="text-sm text-emerald-700">
              The uploaded files match the selected template. You can save this
              onboarding record.
            </p>
          </div>
        ) : (
          <>
            <p className="mt-6 mb-2 text-sm text-gray-500">
              Select one or more errors to override.
            </p>

            <DataTable
              title="Validation Errors"
              selectedItemName="Error"
              storageKey="dataOnboardingValidationErrors"
              // The override panel sits directly beneath, so drop the table's
              // default bottom margin.
              containerClassName="mb-4"
              columns={createValidationErrorColumns()}
              data={errors as unknown as Record<string, unknown>[]}
              rowKey={(row) => (row as unknown as ValidationError).id}
              showCheckbox
              showActions={false}
              // Selection here means "errors to override", not participants, so
              // the participant-name badges must stay out of the toolbar.
              showParticipantNames={false}
              onRowSelect={handleRowSelect}
              itemsPerPage={itemsPerPage}
              currentPage={currentPage}
              totalItems={errors.length}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
              emptyMessage="No validation errors"
            />

            {showOverridePanel && (
              <div className="rounded-lg border border-gray-200 p-4">
                <h4 className="text-sm font-semibold text-dims-primary">
                  Override Errors ({selectedIds.size} selected)
                </h4>
                <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-end">
                  <div className="flex-1">
                    <FormTextarea
                      label="Reason for Override"
                      required
                      rows={2}
                      value={reason}
                      error={reasonError}
                      placeholder="Explain why these errors are acceptable."
                      onChange={(event) => {
                        setReason(event.target.value);
                        if (reasonError) setReasonError(undefined);
                      }}
                    />
                  </div>
                  <div className="flex shrink-0 gap-3">
                    <Button variant="outline" onClick={handleCancelOverride}>
                      Cancel
                    </Button>
                    <Button onClick={handleConfirmOverride}>
                      Confirm Override
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </StepCard>

      <div className="mt-6 flex items-center justify-between">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft />
          Back
        </Button>
        <Button onClick={onSave} disabled={!canSave}>
          Save
        </Button>
      </div>
    </div>
  );
}
