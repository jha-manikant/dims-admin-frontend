"use client";

import { DataTable } from "@/components/common/data-table/DataTable";
import FileDropzone from "@/components/common/FileDropzone";
import StatCard from "@/components/common/StatCard";
import { useToast } from "@/components/common/toast/useToast";
import { Button } from "@/components/ui/button";
import { formatTemplateDate } from "@/components/data-transfer-template/dataTransferTemplateUtils";
import StepCard from "@/components/data-transfer-template/steps/StepCard";
import {
  computeMappingSummary,
  createValueMappingColumns,
  isExcelFile,
  MAPPING_FILE_ACCEPT,
  MappingFileMeta,
  seedMappingFile,
  seedValueMappingRows,
  ValueMappingRow,
} from "@/components/data-transfer-template/steps/uploadMappingFileUtils";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  List,
  RefreshCw,
  Trash2,
  XCircle,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";

interface UploadMappingFileStepProps {
  onBack: () => void;
  /** Persists the template, resets the wizard and returns to step 1. */
  onSave: () => void;
}

export default function UploadMappingFileStep({
  onBack,
  onSave,
}: UploadMappingFileStepProps) {
  const { toast, toastSuccess } = useToast();
  const replaceInputRef = useRef<HTMLInputElement>(null);

  const [mappingFile, setMappingFile] = useState<MappingFileMeta | null>(
    seedMappingFile
  );
  const [rows, setRows] = useState<ValueMappingRow[]>(seedValueMappingRows);

  const summary = useMemo(() => computeMappingSummary(rows), [rows]);

  const acceptMappingFile = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    if (!isExcelFile(file.name)) {
      toast({
        variant: "destructive",
        title: "File not added",
        description: `"${file.name}": only Excel (.xlsx, .xls) files are allowed.`,
      });
      return;
    }
    setMappingFile({
      name: file.name,
      uploadedOn: new Date().toISOString(),
      uploadedBy: "You",
    });
    // Without an in-browser Excel parser we surface the seed rows so the mapping
    // table is populated; the backend will derive these on upload.
    setRows(seedValueMappingRows);
    toastSuccess("Mapping file uploaded", file.name);
  };

  const setDimsValue = (rowId: string, value: string) =>
    setRows((prev) =>
      prev.map((r) => (r.id === rowId ? { ...r, dimsValue: value } : r))
    );

  const handleDelete = () => {
    setMappingFile(null);
    setRows([]);
    toast({ variant: "default", title: "Mapping file removed" });
  };

  const handlePlaceholder = (title: string) =>
    toast({ variant: "default", title, description: "This will be available soon." });

  const handleSaveTemplate = () => {
    if (summary.errors > 0) {
      toast({
        variant: "destructive",
        title: "Cannot save template",
        description: `Resolve ${summary.unmapped} unmapped value(s) before saving.`,
      });
      return;
    }
    toastSuccess("Template saved", "All details, files and mappings were saved.");
    onSave();
  };

  const columns = useMemo(() => createValueMappingColumns(setDimsValue), []);

  return (
    <div>
      <StepCard
        title="Step 4: Upload Mapping File"
        subtitle="Upload an Excel mapping file to map source values to DIMS static dropdown values. Review and download the mapping below."
      >
        <FileDropzone
          accept={MAPPING_FILE_ACCEPT}
          onFiles={acceptMappingFile}
          title="Drag and drop your mapping Excel file here"
          buttonLabel="Choose File"
          buttonVariant="outline"
          helperText="Only Excel (.xlsx, .xls) files are allowed."
        />

        {/* Hidden input backing the "Replace File" action. */}
        <input
          ref={replaceInputRef}
          type="file"
          accept={MAPPING_FILE_ACCEPT}
          className="hidden"
          onChange={(e) => {
            if (e.target.files) acceptMappingFile(Array.from(e.target.files));
            e.target.value = "";
          }}
        />

        {mappingFile && (
          <>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 p-3">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="h-7 w-7 text-emerald-600" />
                <div>
                  <p className="text-sm font-medium text-dims-text-dark">
                    {mappingFile.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    Uploaded on {formatTemplateDate(mappingFile.uploadedOn)} ·
                    Uploaded by {mappingFile.uploadedBy}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  onClick={() => handlePlaceholder("Download Mapping")}
                >
                  <Download />
                  Download Mapping
                </Button>
                <Button
                  variant="outline"
                  onClick={() => replaceInputRef.current?.click()}
                >
                  <RefreshCw />
                  Replace File
                </Button>
                <Button
                  variant="outline"
                  className="border-red-200 text-dims-red hover:bg-red-50"
                  onClick={handleDelete}
                >
                  <Trash2 />
                  Delete
                </Button>
              </div>
            </div>

            <div className="mt-6">
              <h4 className="mb-3 text-sm font-semibold text-dims-text-dark">
                Mapping Summary
              </h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <StatCard
                  icon={List}
                  label="Static Dropdown Fields"
                  value={summary.staticFields}
                  color="blue"
                />
                <StatCard
                  icon={Database}
                  label="Total Source Values"
                  value={summary.totalValues}
                  color="teal"
                />
                <StatCard
                  icon={CheckCircle2}
                  label="Mapped"
                  value={summary.mapped}
                  color="green"
                />
                <StatCard
                  icon={AlertTriangle}
                  label="Unmapped"
                  value={summary.unmapped}
                  color="yellow"
                />
                <StatCard
                  icon={XCircle}
                  label="Errors"
                  value={summary.errors}
                  color="red"
                />
              </div>
            </div>

            <div className="mt-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h4 className="text-sm font-semibold text-dims-text-dark">
                    Dropdown Value Mapping
                  </h4>
                  <p className="mt-1 text-sm text-gray-500">
                    Each row maps one source value from an uploaded file column to
                    one DIMS static dropdown value.
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => handlePlaceholder("Export")}
                >
                  <Download />
                  Export
                </Button>
              </div>

              <div className="mt-3">
                <DataTable
                  columns={columns}
                  data={rows as unknown as Record<string, unknown>[]}
                  showCheckbox={false}
                  showActions={false}
                  itemsPerPage={10}
                  totalItems={rows.length}
                />
              </div>
            </div>
          </>
        )}
      </StepCard>

      <div className="mt-6 flex items-center justify-between">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft />
          Back
        </Button>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => toastSuccess("Draft saved", "Your template was saved as a draft.")}
          >
            Save as Draft
          </Button>
          <Button onClick={handleSaveTemplate}>Save Template</Button>
        </div>
      </div>
    </div>
  );
}
