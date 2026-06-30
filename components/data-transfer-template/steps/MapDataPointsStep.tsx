"use client";

import { CollapsibleSection } from "@/components/common/CollapsibleSection";
import FormInput from "@/components/common/form/FormInput";
import FormSelect from "@/components/common/form/FormSelect";
import StatusChip from "@/components/common/StatusChip";
import { useToast } from "@/components/common/toast/useToast";
import { Button } from "@/components/ui/button";
import { UploadedDataFile } from "@/components/data-transfer-template/dataTransferTemplateUtils";
import StepCard from "@/components/data-transfer-template/steps/StepCard";
import {
  buildDataDictionaryRows,
  buildInitialMappings,
  DataPointMappings,
  getDataPointSections,
  getUnmappedMandatory,
} from "@/components/data-transfer-template/steps/mapDataPointsUtils";
import { ArrowLeft, ArrowRight, Download } from "lucide-react";
import { useEffect, useMemo } from "react";

interface MapDataPointsStepProps {
  docketType?: string;
  uploadedFiles: UploadedDataFile[];
  /** Persisted mappings owned by the wizard; `null` until first seeded. */
  mappings: DataPointMappings | null;
  onMappingsChange: (mappings: DataPointMappings) => void;
  onBack: () => void;
  onNext: () => void;
}

export default function MapDataPointsStep({
  docketType,
  uploadedFiles,
  mappings,
  onMappingsChange,
  onBack,
  onNext,
}: MapDataPointsStepProps) {
  const { toast, toastError, toastSuccess } = useToast();

  const sections = useMemo(
    () => getDataPointSections(docketType),
    [docketType]
  );

  // Seed the initial mappings the first time this step is shown, using the files
  // uploaded so far. After that the wizard holds the value, so it survives
  // navigating to step 4 and back without clobbering the user's edits.
  const seededMappings = useMemo(
    () => buildInitialMappings(sections, uploadedFiles),
    [sections, uploadedFiles]
  );
  useEffect(() => {
    if (mappings === null) onMappingsChange(seededMappings);
  }, [mappings, seededMappings, onMappingsChange]);

  const currentMappings = mappings ?? seededMappings;

  const fileOptions = useMemo(
    () => uploadedFiles.map((f) => ({ label: f.name, value: f.id })),
    [uploadedFiles]
  );

  const columnOptionsFor = (fileId?: string) => {
    const file = uploadedFiles.find((f) => f.id === fileId);
    return (file?.columns ?? []).map((c) => ({ label: c, value: c }));
  };

  const setFile = (dpId: string, fileId: string) =>
    onMappingsChange({
      ...currentMappings,
      // Changing the file invalidates the previously chosen column.
      [dpId]: { ...currentMappings[dpId], fileId, column: undefined },
    });

  const setColumn = (dpId: string, column: string) =>
    onMappingsChange({
      ...currentMappings,
      [dpId]: { ...currentMappings[dpId], column },
    });

  const setDefaultValue = (dpId: string, defaultValue: string) =>
    onMappingsChange({
      ...currentMappings,
      [dpId]: { ...currentMappings[dpId], defaultValue },
    });

  const handleNext = () => {
    const unmapped = getUnmappedMandatory(sections, currentMappings);
    if (unmapped.length > 0) {
      toast({
        variant: "destructive",
        title: "Mandatory data points not mapped",
        description: `Map a file and column for: ${unmapped
          .map((dp) => dp.label)
          .join(", ")}.`,
      });
      return;
    }
    onNext();
  };

  const handleDownloadDictionary = async () => {
    try {
      const rows = buildDataDictionaryRows(sections, currentMappings, uploadedFiles);
      const aoa = [
        ["#", "Page", "Data Point", "Mandatory", "File Name", "Column Name", "Default Value"],
        ...rows.map((r, i) => [
          i + 1,
          r.page,
          r.dataPoint,
          r.mandatory,
          r.fileName,
          r.columnName,
          r.defaultValue,
        ]),
      ];

      const { utils, writeFile } = await import("xlsx");
      const sheet = utils.aoa_to_sheet(aoa);
      const workbook = utils.book_new();
      utils.book_append_sheet(workbook, sheet, "Data Dictionary");
      writeFile(workbook, "data-dictionary.csv", { bookType: "csv" });

      toastSuccess("Data dictionary downloaded", `${rows.length} data points exported.`);
    } catch (error) {
      toastError(error, "Failed to export the data dictionary.");
    }
  };

  return (
    <div>
      <StepCard
        title="Step 3: Map Data Points"
        subtitle="Map each data point with the appropriate file and column. Provide default value if client data is blank."
        headerRight={
          <Button variant="outline" onClick={handleDownloadDictionary}>
            <Download />
            Download Data Dictionary
          </Button>
        }
      >
        <div className="flex flex-col gap-3">
          {sections.map((section, index) => (
            <CollapsibleSection
              key={section.page}
              title={`Page: ${section.page}`}
              defaultOpen={index === 0}
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-205 text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="px-4 py-3 font-medium">#</th>
                      <th className="px-4 py-3 font-medium">Data Point</th>
                      <th className="px-4 py-3 font-medium">Mandatory</th>
                      <th className="px-4 py-3 font-medium">File Name</th>
                      <th className="px-4 py-3 font-medium">Column Name</th>
                      <th className="px-4 py-3 font-medium">Default Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {section.dataPoints.map((dp, rowIndex) => {
                      const mapping = currentMappings[dp.id] ?? {};
                      return (
                        <tr
                          key={dp.id}
                          className="border-t border-gray-100 align-middle text-dims-text-dark"
                        >
                          <td className="px-4 py-3 text-gray-500">
                            {rowIndex + 1}
                          </td>
                          <td className="px-4 py-3 font-medium">{dp.label}</td>
                          <td className="px-4 py-3">
                            <StatusChip
                              label={dp.mandatory ? "Yes" : "No"}
                              color={dp.mandatory ? "green" : "gray"}
                            />
                          </td>
                          <td className="w-56 px-4 py-3">
                            <FormSelect
                              options={fileOptions}
                              value={mapping.fileId}
                              onValueChange={(value) => setFile(dp.id, value)}
                              placeholder="Select file"
                            />
                          </td>
                          <td className="w-56 px-4 py-3">
                            <FormSelect
                              options={columnOptionsFor(mapping.fileId)}
                              value={mapping.column}
                              onValueChange={(value) => setColumn(dp.id, value)}
                              placeholder="Select column"
                              disabled={!mapping.fileId}
                            />
                          </td>
                          <td className="w-44 px-4 py-3">
                            <FormInput
                              value={mapping.defaultValue ?? ""}
                              onChange={(e) =>
                                setDefaultValue(dp.id, e.target.value)
                              }
                              placeholder={dp.mandatory ? "N/A" : "Unknown"}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CollapsibleSection>
          ))}
        </div>
      </StepCard>

      <div className="mt-6 flex items-center justify-between">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft />
          Back
        </Button>
        <Button onClick={handleNext}>
          Next
          <ArrowRight />
        </Button>
      </div>
    </div>
  );
}
