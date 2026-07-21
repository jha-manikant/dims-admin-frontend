"use client";

import FileDropzone from "@/components/common/FileDropzone";
import { HoverValueList } from "@/components/common/HoverValueList";
import IconButton from "@/components/common/IconButton";
import { useToast } from "@/components/common/toast/useToast";
import { Button } from "@/components/ui/button";
import {
  formatTemplateDate,
  UploadedDataFile,
} from "@/components/data-transfer-template/dataTransferTemplateUtils";
import StepCard from "@/components/data-transfer-template/steps/StepCard";
import {
  buildUploadedFile,
  DATA_FILE_ACCEPT,
  MAX_DATA_FILE_SIZE_MB,
  validateDataFiles,
} from "@/components/data-transfer-template/steps/uploadDataFilesUtils";
import { ArrowLeft, ArrowRight, Trash2 } from "lucide-react";

const COLUMN_PREVIEW_COUNT = 3;

interface UploadDataFilesStepProps {
  uploadedFiles: UploadedDataFile[];
  onAddFiles: (files: UploadedDataFile[]) => void;
  onRemoveFile: (id: string) => void;
  onBack: () => void;
  onNext: () => void;
  /** Omitted when the user can't save; renders the Save as Draft action when set. */
  onSaveDraft?: () => void;
  isSaving?: boolean;
}

export default function UploadDataFilesStep({
  uploadedFiles,
  onAddFiles,
  onRemoveFile,
  onBack,
  onNext,
  onSaveDraft,
  isSaving = false,
}: UploadDataFilesStepProps) {
  const { toast, toastError } = useToast();

  const handleFiles = async (files: File[]) => {
    const existingNames = uploadedFiles.map((f) => f.name);
    const { valid, errors } = validateDataFiles(files, existingNames);

    errors.forEach((message) =>
      toast({ variant: "destructive", title: "File not added", description: message })
    );

    if (valid.length === 0) return;

    try {
      const built = await Promise.all(valid.map(buildUploadedFile));
      onAddFiles(built);
    } catch (error) {
      toastError(error, "Failed to read the uploaded file(s).");
    }
  };

  return (
    <div>
      <StepCard
        title="Step 2: Upload Data Files"
        subtitle="Upload empty CSV or XLSX files. We will capture the file name and column headers."
      >
        <FileDropzone
          accept={DATA_FILE_ACCEPT}
          multiple
          onFiles={handleFiles}
          title="Drag and drop files here or"
          buttonLabel="Choose Files"
          helperText={
            <span className="inline-flex items-center gap-3">
              <span>Supported formats: CSV, XLSX</span>
              <span className="text-gray-300">|</span>
              <span>Max file size: {MAX_DATA_FILE_SIZE_MB}MB</span>
            </span>
          }
        />

        {uploadedFiles.length > 0 && (
          <div className="mt-6">
            <h4 className="mb-3 text-sm font-semibold text-dims-text-dark">
              Uploaded Files ({uploadedFiles.length})
            </h4>

            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <table className="w-full min-w-180 text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-4 py-3 font-medium">File Name</th>
                    <th className="px-4 py-3 font-medium">File Type</th>
                    <th className="px-4 py-3 font-medium">Column Headers</th>
                    <th className="px-4 py-3 font-medium">Uploaded On</th>
                    <th className="px-4 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {uploadedFiles.map((file) => {
                    const preview = file.columns.slice(0, COLUMN_PREVIEW_COUNT);
                    const remaining = file.columns.length - preview.length;
                    return (
                      <tr
                        key={file.id}
                        className="border-t border-gray-100 text-dims-text-dark"
                      >
                        <td className="px-4 py-3">{file.name}</td>
                        <td className="px-4 py-3 text-gray-600">{file.type}</td>
                        <td className="px-4 py-3">
                          {file.columns.length === 0 ? (
                            <span className="text-gray-400">—</span>
                          ) : (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {preview.map((col) => (
                                <span
                                  key={col}
                                  className="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-600"
                                >
                                  {col}
                                </span>
                              ))}
                              {remaining > 0 && (
                                <HoverValueList
                                  values={file.columns}
                                  trigger={
                                    <span className="cursor-default rounded-md px-1 text-xs font-medium text-dims-primary">
                                      +{remaining} more
                                    </span>
                                  }
                                />
                              )}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {formatTemplateDate(file.uploadedOn)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end">
                            <IconButton
                              icon={Trash2}
                              iconSize={16}
                              color="red"
                              tooltip="Remove file"
                              onClick={() => onRemoveFile(file.id)}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </StepCard>

      <div className="mt-6 flex items-center justify-between">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft />
          Back
        </Button>
        <div className="flex gap-2">
          {onSaveDraft && (
            <Button variant="outline" onClick={onSaveDraft} disabled={isSaving}>
              {isSaving ? "Saving…" : "Save as Draft"}
            </Button>
          )}
          <Button onClick={onNext} disabled={uploadedFiles.length === 0}>
            Next
            <ArrowRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
