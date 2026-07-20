"use client";

import { useCallback, useMemo, useState } from "react";
import {
  DataTransferTemplate,
  TEMPLATE_WIZARD_STEPS,
  TemplateDetailsFormValues,
  UploadedDataFile,
} from "@/components/data-transfer-template/dataTransferTemplateUtils";
import { DataPointMappings } from "@/components/data-transfer-template/steps/mapDataPointsUtils";
import {
  MappingFileMeta,
  ValueMappingRow,
} from "@/components/data-transfer-template/steps/uploadMappingFileUtils";
import { useAuth } from "@/contexts/AuthContext";

const TOTAL_STEPS = TEMPLATE_WIZARD_STEPS.length;

/**
 * Owns the Create Template wizard state — the active step and the data collected
 * so far — keeping that logic out of the page/JSX. Steps 2–4 are not built yet;
 * `handleStep1Next` simply records the details and advances so they can be wired
 * up later without touching the page.
 */
export function useTemplateWizard() {
  const { user } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [templateDetails, setTemplateDetails] =
    useState<TemplateDetailsFormValues | null>(null);
  // Starts empty; the user uploads their own data files in step 2.
  const [uploadedFiles, setUploadedFiles] = useState<UploadedDataFile[]>([]);
  // Step 3 data-point mappings. Lifted here (rather than living in the step) so
  // the user's mappings survive navigating away to step 4 and back. `null` means
  // the step hasn't seeded its initial mappings yet.
  const [mappings, setMappings] = useState<DataPointMappings | null>(null);
  // Step 4 — the uploaded mapping files and the value-mapping rows. Lifted here
  // (like uploadedFiles/mappings) so edits survive navigating away and back.
  // Start empty; rows auto-generate when the user uploads a mapping file.
  const [mappingFiles, setMappingFiles] = useState<MappingFileMeta[]>([]);
  const [valueMappingRows, setValueMappingRows] = useState<ValueMappingRow[]>(
    []
  );
  // The Template List shown beside step 1. Starts empty; templates saved in
  // step 4 are added here and persist after the wizard resets.
  const [templates, setTemplates] = useState<DataTransferTemplate[]>([]);

  const createdBy = useMemo(
    () =>
      [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
      user?.email ||
      "You",
    [user]
  );

  const addUploadedFiles = useCallback((files: UploadedDataFile[]) => {
    setUploadedFiles((prev) => [...prev, ...files]);
  }, []);

  const removeUploadedFile = useCallback((id: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const goToStep = useCallback((step: number) => {
    setCurrentStep(Math.min(Math.max(step, 1), TOTAL_STEPS));
  }, []);

  const goNext = useCallback(
    () => setCurrentStep((step) => Math.min(step + 1, TOTAL_STEPS)),
    []
  );

  const goBack = useCallback(
    () => setCurrentStep((step) => Math.max(step - 1, 1)),
    []
  );

  const handleStep1Next = useCallback(
    (values: TemplateDetailsFormValues) => {
      setTemplateDetails(values);
      goNext();
    },
    [goNext]
  );

  /** Clears all collected wizard data and returns to step 1. */
  const resetWizard = useCallback(() => {
    setTemplateDetails(null);
    setUploadedFiles([]);
    setMappings(null);
    setMappingFiles([]);
    setValueMappingRows([]);
    setCurrentStep(1);
  }, []);

  /**
   * Persists the wizard as a new template: records it at the top of the Template
   * List, then resets the wizard back to step 1 for the next one.
   */
  const saveTemplate = useCallback(() => {
    if (!templateDetails) return;
    const newTemplate: DataTransferTemplate = {
      id: `template-${Date.now()}`,
      templateName: templateDetails.templateName,
      // Show the human-readable program name; fall back to the id if unresolved.
      docketType: templateDetails.docketName || templateDetails.docketType,
      createdOn: new Date().toISOString(),
      createdBy,
    };
    setTemplates((prev) => [newTemplate, ...prev]);
    resetWizard();
  }, [templateDetails, createdBy, resetWizard]);

  return {
    currentStep,
    totalSteps: TOTAL_STEPS,
    templateDetails,
    uploadedFiles,
    addUploadedFiles,
    removeUploadedFile,
    mappings,
    setMappings,
    mappingFiles,
    setMappingFiles,
    valueMappingRows,
    setValueMappingRows,
    templates,
    setTemplates,
    saveTemplate,
    goToStep,
    goNext,
    goBack,
    handleStep1Next,
  };
}
