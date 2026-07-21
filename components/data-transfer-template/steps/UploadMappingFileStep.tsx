"use client";

import { DataTable } from "@/components/common/data-table/DataTable";
import FileDropzone from "@/components/common/FileDropzone";
import StatCard from "@/components/common/StatCard";
import { useToast } from "@/components/common/toast/useToast";
import { Button } from "@/components/ui/button";
import { formatTemplateDate } from "@/components/data-transfer-template/dataTransferTemplateUtils";
import { parseDataFile } from "@/components/data-transfer-template/steps/uploadDataFilesUtils";
import StepCard from "@/components/data-transfer-template/steps/StepCard";
import {
  computeMappingSummary,
  createValueMappingColumns,
  emptyValueMappingRow,
  isExcelFile,
  makeRowsForMappingFile,
  MAPPING_FILE_ACCEPT,
  MappingFileMeta,
  ValueMappingRow,
} from "@/components/data-transfer-template/steps/uploadMappingFileUtils";
import { getDocketDropdownFields } from "@/lib/dims/mappings";
import { useDocketMappings } from "@/lib/dims/useDataPointMappingsApi";
import {
  useDropdownDefinitions,
  useDropdownValuesByIds,
} from "@/lib/dims/useDropdownLookups";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  List,
  Plus,
  RefreshCw,
  Trash2,
  XCircle,
} from "lucide-react";
import {
  Dispatch,
  SetStateAction,
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";

interface UploadMappingFileStepProps {
  /** Docket chosen in Step 1 — scopes which mapped dropdown fields are offered. */
  docketType?: string;
  mappingFiles: MappingFileMeta[];
  setMappingFiles: Dispatch<SetStateAction<MappingFileMeta[]>>;
  rows: ValueMappingRow[];
  setRows: Dispatch<SetStateAction<ValueMappingRow[]>>;
  onBack: () => void;
  /** Persists the template as a draft or a final record, then resets the wizard. */
  onSave: (status: "draft" | "final") => void;
  /** Whether the user may save at all (hides both save actions when false). */
  canSave?: boolean;
  isSaving?: boolean;
}

export default function UploadMappingFileStep({
  docketType,
  mappingFiles,
  setMappingFiles,
  rows,
  setRows,
  onBack,
  onSave,
  canSave = true,
  isSaving = false,
}: UploadMappingFileStepProps) {
  const { toast, toastError, toastSuccess } = useToast();
  const { mappings: docketMappings, isLoading: mappingsLoading } =
    useDocketMappings(docketType);

  const replaceInputRef = useRef<HTMLInputElement>(null);
  const replaceTargetId = useRef<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // The dropdown fields mapped for this docket in the Map Data Points flow, and
  // their values (prefetched — a per-row hook can't run inside a table cell).
  const dropdownFields = useMemo(
    () => getDocketDropdownFields(docketMappings),
    [docketMappings]
  );
  // Full DIMS dropdown catalog — options for the per-row DIMS Field picker.
  const { data: dropdownDefinitions = [] } = useDropdownDefinitions();

  // Prefetch values for every dropdown a row could use: the docket's mapped
  // fields plus any explicit per-row selections.
  const referencedDropdownIds = useMemo(
    () => [
      ...dropdownFields.map((f) => f.dropdownId),
      ...rows.map((r) => r.dropdownId).filter((id): id is string => !!id),
    ],
    [dropdownFields, rows]
  );
  const { valuesById } = useDropdownValuesByIds(referencedDropdownIds);

  const summary = useMemo(
    () => computeMappingSummary(rows, dropdownFields),
    [rows, dropdownFields]
  );

  const acceptMappingFiles = async (files: File[]) => {
    const valid = files.filter((file) => {
      if (isExcelFile(file.name)) return true;
      toast({
        variant: "destructive",
        title: "File not added",
        description: `"${file.name}": only Excel (.xlsx, .xls) files are allowed.`,
      });
      return false;
    });
    if (valid.length === 0) return;

    try {
      // Parse each mapping file: headers become source columns, cell values become
      // source values. Rows auto-generate one per (column, distinct value).
      const built = await Promise.all(
        valid.map(async (file): Promise<MappingFileMeta> => {
          const { columns, columnValues } = await parseDataFile(file);
          return {
            id: crypto.randomUUID(),
            name: file.name,
            uploadedOn: new Date().toISOString(),
            uploadedBy: "You",
            columns,
            columnValues,
          };
        })
      );
      setMappingFiles((prev) => [...prev, ...built]);
      setRows((prev) => [...prev, ...built.flatMap(makeRowsForMappingFile)]);
      toastSuccess(
        valid.length > 1
          ? `${valid.length} mapping files uploaded`
          : "Mapping file uploaded",
        valid.map((f) => f.name).join(", ")
      );
    } catch (error) {
      toastError(error, "Failed to read the uploaded mapping file(s).");
    }
  };

  const triggerReplace = (fileId: string) => {
    replaceTargetId.current = fileId;
    replaceInputRef.current?.click();
  };

  const onReplaceInputChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    const targetId = replaceTargetId.current;
    replaceTargetId.current = null;
    if (!file || !targetId) return;
    if (!isExcelFile(file.name)) {
      toast({
        variant: "destructive",
        title: "File not replaced",
        description: `"${file.name}": only Excel (.xlsx, .xls) files are allowed.`,
      });
      return;
    }
    try {
      const { columns, columnValues } = await parseDataFile(file);
      setMappingFiles((prev) =>
        prev.map((f) =>
          f.id === targetId
            ? {
                ...f,
                name: file.name,
                uploadedOn: new Date().toISOString(),
                uploadedBy: "You",
                columns,
                columnValues,
              }
            : f
        )
      );
      // Regenerate this file's rows from the re-parsed content.
      setRows((prev) => [
        ...prev.filter((r) => r.mappingFileId !== targetId),
        ...makeRowsForMappingFile({
          id: targetId,
          name: file.name,
          uploadedOn: "",
          uploadedBy: "",
          columns,
          columnValues,
        }),
      ]);
      toastSuccess("Mapping file replaced", file.name);
    } catch (error) {
      toastError(error, "Failed to read the mapping file.");
    }
  };

  const handleDeleteFile = (fileId: string) => {
    setMappingFiles((prev) => prev.filter((f) => f.id !== fileId));
    setRows((prev) => prev.filter((r) => r.mappingFileId !== fileId));
    toast({ variant: "default", title: "Mapping file removed" });
  };

  const onRowChange = useCallback(
    (rowId: string, patch: Partial<ValueMappingRow>) =>
      setRows((prev) =>
        prev.map((r) => (r.id === rowId ? { ...r, ...patch } : r))
      ),
    [setRows]
  );

  const onRemoveRow = useCallback(
    (rowId: string) => setRows((prev) => prev.filter((r) => r.id !== rowId)),
    [setRows]
  );

  const handleAddRow = () =>
    setRows((prev) => [...prev, emptyValueMappingRow()]);

  const handlePlaceholder = (title: string) =>
    toast({ variant: "default", title, description: "This will be available soon." });

  // Saving as `final` requires every row mapped — the same rule the server
  // enforces, checked here first so the user gets an instant, specific message.
  // Drafts intentionally skip this.
  const handleSaveTemplate = () => {
    if (summary.errors > 0) {
      toast({
        variant: "destructive",
        title: "Cannot save template",
        description: `Resolve ${summary.unmapped} incomplete row(s) before saving.`,
      });
      return;
    }
    onSave("final");
  };

  const columns = useMemo(
    () =>
      createValueMappingColumns({
        mappingFiles,
        dropdownFields,
        dropdownDefinitions,
        valuesByDropdownId: valuesById,
        onRowChange,
        onRemoveRow,
      }),
    [
      mappingFiles,
      dropdownFields,
      dropdownDefinitions,
      valuesById,
      onRowChange,
      onRemoveRow,
    ]
  );

  const hasMappingSection = mappingFiles.length > 0 || rows.length > 0;

  return (
    <div>
      <StepCard
        title="Step 4: Upload Mapping File"
        subtitle="Upload one or more Excel mapping files, then map each source value to a DIMS dropdown value."
      >
        <FileDropzone
          accept={MAPPING_FILE_ACCEPT}
          multiple
          onFiles={acceptMappingFiles}
          title="Drag and drop your mapping Excel file(s) here"
          buttonLabel="Choose Files"
          buttonVariant="outline"
          helperText="Only Excel (.xlsx, .xls) files are allowed."
        />

        {/* Hidden input backing per-file "Replace File". */}
        <input
          ref={replaceInputRef}
          type="file"
          accept={MAPPING_FILE_ACCEPT}
          className="hidden"
          onChange={onReplaceInputChange}
        />

        {mappingFiles.length > 0 && (
          <div className="mt-4 flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-dims-text-dark">
              Uploaded Mapping Files ({mappingFiles.length})
            </h4>
            {mappingFiles.map((file) => (
              <div
                key={file.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 p-3"
              >
                <div className="flex items-center gap-3">
                  <FileSpreadsheet className="h-7 w-7 text-emerald-600" />
                  <div>
                    <p className="text-sm font-medium text-dims-text-dark">
                      {file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      Uploaded on {formatTemplateDate(file.uploadedOn)} · Uploaded
                      by {file.uploadedBy}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => triggerReplace(file.id)}>
                    <RefreshCw />
                    Replace File
                  </Button>
                  <Button
                    variant="outline"
                    className="border-red-200 text-dims-red hover:bg-red-50"
                    onClick={() => handleDeleteFile(file.id)}
                  >
                    <Trash2 />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {hasMappingSection && (
          <>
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
                    Each row maps one source value to a DIMS dropdown value. DIMS
                    Value options come from the dropdown fields mapped in Map Data
                    Points for this docket.
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleAddRow}>
                    <Plus />
                    Add Row
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handlePlaceholder("Export")}
                  >
                    <Download />
                    Export
                  </Button>
                </div>
              </div>

              {mappingsLoading ? (
                <p className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-dims-primary border-t-transparent" />
                  Loading DIMS fields…
                </p>
              ) : (
                dropdownFields.length === 0 && (
                  <p className="mt-3 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4 text-sm text-gray-500">
                    No dropdown fields are configured for this docket in{" "}
                    <span className="font-medium text-dims-text-dark">
                      Map Data Points
                    </span>
                    , so pick a DIMS field per row below to map its values.
                  </p>
                )
              )}

              <div className="mt-3">
                <DataTable
                  columns={columns}
                  data={rows as unknown as Record<string, unknown>[]}
                  enableColumnVisibility={false}
                  showCheckbox={false}
                  showActions={false}
                  currentPage={currentPage}
                  onPageChange={setCurrentPage}
                  itemsPerPage={itemsPerPage}
                  onItemsPerPageChange={setItemsPerPage}
                  totalItems={rows.length}
                  emptyMessage="No mapping rows yet. Upload a file or use Add Row."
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
        {canSave && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => onSave("draft")}
              disabled={isSaving}
            >
              {isSaving ? "Saving…" : "Save as Draft"}
            </Button>
            <Button onClick={handleSaveTemplate} disabled={isSaving}>
              {isSaving ? "Saving…" : "Save Template"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
