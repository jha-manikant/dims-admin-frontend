"use client";

import FileDropzone from "@/components/common/FileDropzone";
import FormSelect from "@/components/common/form/FormSelect";
import { useToast } from "@/components/common/toast/useToast";
import { Button } from "@/components/ui/button";
import { OnboardingUploadedFile } from "@/components/data-onboarding/dataOnboardingUtils";
import {
  ONBOARDING_ENTITIES,
  ONBOARDING_TEMPLATES,
} from "@/components/data-onboarding/steps/onboardingValidationUtils";
import StepCard from "@/components/data-transfer-template/steps/StepCard";
import {
  buildUploadedFile,
  MAX_DATA_FILE_SIZE_MB,
  validateDataFiles,
} from "@/components/data-transfer-template/steps/uploadDataFilesUtils";
import { ArrowRight, FileSpreadsheet, FileText, Info, X } from "lucide-react";
import { useState } from "react";

interface UploadDataStepProps {
  entityId: string;
  onEntityChange: (value: string) => void;
  templateId: string;
  onTemplateChange: (value: string) => void;
  uploadedFiles: OnboardingUploadedFile[];
  onAddFiles: (files: OnboardingUploadedFile[]) => void;
  onRemoveFile: (id: string) => void;
  onValidate: () => void;
  isEditing?: boolean;
  onCancelEdit?: () => void;
}

const entityOptions = ONBOARDING_ENTITIES.map((entity) => ({
  label: entity.name,
  value: entity.id,
}));

const templateOptions = ONBOARDING_TEMPLATES.map((template) => ({
  label: template.name,
  value: template.id,
}));

export default function UploadDataStep({
  entityId,
  onEntityChange,
  templateId,
  onTemplateChange,
  uploadedFiles,
  onAddFiles,
  onRemoveFile,
  onValidate,
  isEditing = false,
  onCancelEdit,
}: UploadDataStepProps) {
  const { toast, toastError } = useToast();
  const [errors, setErrors] = useState<{
    entity?: string;
    template?: string;
    files?: string;
  }>({});

  const clearError = (field: keyof typeof errors) =>
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });

  const handleFiles = async (files: File[]) => {
    const existingNames = uploadedFiles.map((file) => file.name);
    const { valid, errors: fileErrors } = validateDataFiles(files, existingNames);

    if (fileErrors.length > 0) {
      const unsupported = fileErrors.some((message) =>
        message.includes("unsupported format")
      );
      setErrors((prev) => ({
        ...prev,
        files: unsupported
          ? "Only CSV and XLSX files are supported."
          : fileErrors[0],
      }));
    }

    fileErrors.forEach((message) =>
      toast({
        variant: "destructive",
        title: "File not added",
        description: message,
      })
    );

    if (valid.length === 0) return;

    try {
      const built = await Promise.all(valid.map(buildUploadedFile));
      onAddFiles(built);
      if (fileErrors.length === 0) clearError("files");
    } catch (error) {
      toastError(error, "Failed to read the uploaded file(s).");
    }
  };

  const handleValidateClick = () => {
    const nextErrors: typeof errors = {};
    if (!entityId) nextErrors.entity = "Entity Name is required.";
    if (!templateId) nextErrors.template = "Template is required.";
    if (uploadedFiles.length === 0) {
      nextErrors.files = "Please upload at least one file.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onValidate();
  };

  return (
    <div>
      <StepCard
        title="Step 1: Upload Data"
        subtitle="Select the entity, template and upload data files sent from the client."
        headerRight={
          isEditing && (
            <Button variant="outline" onClick={onCancelEdit}>
              Cancel Edit
            </Button>
          )
        }
      >
        <div className="flex flex-col gap-5">
          {isEditing && (
            <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
              <Info size={16} className="mt-0.5 shrink-0" />
              <span>
                You are editing an existing onboarding record. Re-upload the data
                files and validate again to save your changes.
              </span>
            </div>
          )}
          {/* Row 1 — the two selections sit side by side. */}
          <div className="grid gap-5 md:grid-cols-2">
            <FormSelect
              label="Entity Name"
              required
              placeholder="Select Entity"
              options={entityOptions}
              value={entityId}
              error={errors.entity}
              onValueChange={(value) => {
                onEntityChange(value);
                clearError("entity");
              }}
            />
            <FormSelect
              label="Template"
              required
              placeholder="Select Template"
              options={templateOptions}
              value={templateId}
              error={errors.template}
              onValueChange={(value) => {
                onTemplateChange(value);
                clearError("template");
              }}
            />
          </div>

          {/* Row 2 — the upload area spans the full width beneath them. */}
          <div>
            <label className="text-sm font-medium text-gray-700">
              Upload Data Files
              <span className="ml-1 text-red-500">*</span>
            </label>
            <FileDropzone
              className="mt-1.5"
              layout="stacked"
              multiple
              onFiles={handleFiles}
              title="Drag and drop files here"
              buttonLabel="Choose Files"
              helperText={
                <span className="inline-flex items-center gap-3">
                  <span>Supported formats: CSV, XLSX</span>
                  <span className="text-gray-300">|</span>
                  <span>Max file size: {MAX_DATA_FILE_SIZE_MB}MB</span>
                </span>
              }
            />
            {errors.files && (
              <span className="mt-1 block text-xs text-red-500">
                {errors.files}
              </span>
            )}
          </div>

          {uploadedFiles.length > 0 && (
            <div>
              <h4 className="mb-3 text-sm font-semibold text-dims-text-dark">
                Uploaded Files ({uploadedFiles.length})
              </h4>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {uploadedFiles.map((file) => {
                  const Icon =
                    file.type === "XLSX" ? FileSpreadsheet : FileText;
                  return (
                    <div
                      key={file.id}
                      className="flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2"
                    >
                      <Icon
                        size={16}
                        className={
                          file.type === "XLSX"
                            ? "shrink-0 text-emerald-600"
                            : "shrink-0 text-dims-primary"
                        }
                      />
                      <span className="min-w-0 flex-1 truncate text-sm text-dims-text-dark">
                        {file.name}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${file.name}`}
                        onClick={() => onRemoveFile(file.id)}
                        className="shrink-0 rounded p-0.5 text-gray-400 transition-colors hover:text-dims-red"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 flex justify-end">
          <Button onClick={handleValidateClick}>
            Validate Files
            <ArrowRight />
          </Button>
        </div>
      </StepCard>
    </div>
  );
}
