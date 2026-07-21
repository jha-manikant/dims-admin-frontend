"use client";

import {
  useCallback,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import {
  TEMPLATE_WIZARD_STEPS,
  TemplateDetailsFormValues,
  UploadedDataFile,
} from "@/components/data-transfer-template/dataTransferTemplateUtils";
import { DataPointMappings } from "@/components/data-transfer-template/steps/mapDataPointsUtils";
import {
  MappingFileMeta,
  ValueMappingRow,
} from "@/components/data-transfer-template/steps/uploadMappingFileUtils";
import {
  copyTemplateName,
  fromTemplateDetail,
  toTemplateBody,
} from "@/components/data-transfer-template/templatePayload";
import type {
  DataTransferTemplateDetail,
  TemplateBody,
  TemplateStatus,
} from "@/lib/api/dataTransferTemplates";
import {
  getDocketDropdownFields,
  type DataPointMappingEntity,
} from "@/lib/dims/mappings";
import { useDocketMappings } from "@/lib/dims/useDataPointMappingsApi";

const TOTAL_STEPS = TEMPLATE_WIZARD_STEPS.length;

/**
 * Owns the Create/Edit Template wizard state — the active step and the data
 * collected so far — keeping that logic out of the page/JSX. The wizard holds
 * state and assembles the API payload; the page owns the mutations.
 *
 * `templateId` is null for a new template and set when editing an existing one
 * (so the page knows to POST vs PUT).
 */
export function useTemplateWizard() {
  const [currentStep, setCurrentStep] = useState(1);
  /** Set when editing a saved template; null for a new one. */
  const [templateId, setTemplateId] = useState<string | null>(null);
  // Tracks whether the user has made edits that aren't persisted yet, so the
  // page can warn before navigating away. Automatic state (Step 3's initial
  // seeding, hydration) deliberately does NOT set this.
  const [isDirty, setIsDirty] = useState(false);
  const [templateDetails, setTemplateDetails] =
    useState<TemplateDetailsFormValues | null>(null);
  // Starts empty; the user uploads their own data files in step 2.
  const [uploadedFiles, setUploadedFiles] = useState<UploadedDataFile[]>([]);
  // Step 3 data-point mappings. Lifted here (rather than living in the step) so
  // the user's mappings survive navigating away to step 4 and back. `null` means
  // the step hasn't seeded its initial mappings yet.
  const [mappings, setMappings] = useState<DataPointMappings | null>(null);
  // Which Map Data Points mapping drives Step 3. Lifted out of the step so it
  // can be persisted as the template's `dataPointMappingId` — without it the
  // saved Step-3 rows couldn't be tied back to their source mapping.
  const [selectedMappingId, setSelectedMappingId] = useState<
    string | undefined
  >();
  // Step 4 — the uploaded mapping files and the value-mapping rows. Lifted here
  // (like uploadedFiles/mappings) so edits survive navigating away and back.
  // Start empty; rows auto-generate when the user uploads a mapping file.
  const [mappingFiles, setMappingFiles] = useState<MappingFileMeta[]>([]);
  const [valueMappingRows, setValueMappingRows] = useState<ValueMappingRow[]>(
    []
  );

  // The docket's mappings — needed to resolve the active mapping (for the
  // Step-3 data-point snapshots) and its dropdown fields (for the Step-4
  // effective dropdown ids) when assembling the payload. Steps 3/4 call this
  // too; react-query dedupes, so there are no extra requests.
  const { mappings: docketMappings, isLoading: isLoadingMappings } =
    useDocketMappings(templateDetails?.docketType);
  const activeMapping = useMemo(
    () =>
      docketMappings.find((m) => m.id === selectedMappingId) ??
      docketMappings[0],
    [docketMappings, selectedMappingId]
  );
  const dropdownFields = useMemo(
    () => getDocketDropdownFields(docketMappings),
    [docketMappings]
  );

  const addUploadedFiles = useCallback((files: UploadedDataFile[]) => {
    setIsDirty(true);
    setUploadedFiles((prev) => [...prev, ...files]);
  }, []);

  const removeUploadedFile = useCallback((id: string) => {
    setIsDirty(true);
    setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  // ─── Dirty-marking wrappers around the raw setters ─────────────────────────
  // Each keeps the `Dispatch<SetStateAction<T>>` signature the steps expect.

  const setMappingsDirty = useCallback<Dispatch<SetStateAction<DataPointMappings | null>>>(
    (action) => {
      setIsDirty(true);
      setMappings(action);
    },
    []
  );

  /**
   * Step 3 seeds an initial mapping automatically the first time it renders.
   * That's not a user edit, so it must not arm the unsaved-changes guard.
   */
  const seedMappings = useCallback((seeded: DataPointMappings) => {
    setMappings(seeded);
  }, []);

  const setSelectedMappingIdDirty = useCallback((mappingId: string) => {
    setIsDirty(true);
    setSelectedMappingId(mappingId);
  }, []);

  const setMappingFilesDirty = useCallback<Dispatch<SetStateAction<MappingFileMeta[]>>>(
    (action) => {
      setIsDirty(true);
      setMappingFiles(action);
    },
    []
  );

  const setValueMappingRowsDirty = useCallback<Dispatch<SetStateAction<ValueMappingRow[]>>>(
    (action) => {
      setIsDirty(true);
      setValueMappingRows(action);
    },
    []
  );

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
      setIsDirty(true);
      setTemplateDetails(values);
      goNext();
    },
    [goNext]
  );

  /** Clears all collected wizard data and returns to step 1. */
  const startNewTemplate = useCallback(() => {
    setIsDirty(false);
    setTemplateId(null);
    setTemplateDetails(null);
    setUploadedFiles([]);
    setMappings(null);
    setSelectedMappingId(undefined);
    setMappingFiles([]);
    setValueMappingRows([]);
    setCurrentStep(1);
  }, []);

  /**
   * Loads a saved template into the wizard. `mappingEntity` (the template's
   * referenced Map Data Points mapping) lets Step-3 rows be re-keyed onto its
   * current data-point ids. `asCopy` drops the id and suffixes the name so the
   * result saves as a brand-new template.
   */
  const loadTemplate = useCallback(
    (
      detail: DataTransferTemplateDetail,
      mappingEntity?: DataPointMappingEntity,
      asCopy = false
    ) => {
      const hydrated = fromTemplateDetail(detail, mappingEntity);
      // Freshly loaded from the server (or cloned) — nothing unsaved yet.
      setIsDirty(false);
      setTemplateId(asCopy ? null : detail.id);
      setTemplateDetails({
        ...hydrated.templateDetails,
        templateName: asCopy
          ? copyTemplateName(hydrated.templateDetails.templateName)
          : hydrated.templateDetails.templateName,
      });
      setUploadedFiles(hydrated.uploadedFiles);
      setMappings(hydrated.mappings);
      setSelectedMappingId(hydrated.selectedMappingId);
      setMappingFiles(hydrated.mappingFiles);
      setValueMappingRows(hydrated.valueMappingRows);
      setCurrentStep(1);
    },
    []
  );

  /**
   * Called after a successful save that keeps the user in the wizard (the
   * "Save as Draft" flow). Adopting the server id flips subsequent saves from
   * POST to PUT, so repeatedly drafting updates one record instead of creating
   * a new one each time.
   */
  const adoptSavedTemplate = useCallback((id: string) => {
    setIsDirty(false);
    setTemplateId(id);
  }, []);

  /** Clears the unsaved-changes flag without touching any wizard data. */
  const markSaved = useCallback(() => setIsDirty(false), []);

  /**
   * Assembles the API payload from the current state. Returns null when Step 1
   * hasn't been completed (name + docket are required for any save).
   */
  const buildBody = useCallback(
    (status: TemplateStatus): TemplateBody | null => {
      if (!templateDetails) return null;
      return toTemplateBody(
        {
          templateDetails,
          uploadedFiles,
          mappings: mappings ?? {},
          mappingFiles,
          valueMappingRows,
          selectedMappingId,
          activeMapping,
          dropdownFields,
        },
        status
      );
    },
    [
      templateDetails,
      uploadedFiles,
      mappings,
      mappingFiles,
      valueMappingRows,
      selectedMappingId,
      activeMapping,
      dropdownFields,
    ]
  );

  return {
    currentStep,
    totalSteps: TOTAL_STEPS,
    templateId,
    isEditing: templateId !== null,
    /**
     * True while the docket's mappings are in flight. Saving during this window
     * would build the payload from an unresolved `activeMapping` and — because
     * PUT is a full replace — wipe the template's saved Step-3 rows, so the page
     * blocks saves until it clears.
     */
    isLoadingMappings,
    /** True when there are edits the user hasn't persisted yet. */
    isDirty,
    templateDetails,
    uploadedFiles,
    addUploadedFiles,
    removeUploadedFile,
    mappings,
    setMappings: setMappingsDirty,
    seedMappings,
    selectedMappingId,
    setSelectedMappingId: setSelectedMappingIdDirty,
    mappingFiles,
    setMappingFiles: setMappingFilesDirty,
    valueMappingRows,
    setValueMappingRows: setValueMappingRowsDirty,
    buildBody,
    loadTemplate,
    startNewTemplate,
    adoptSavedTemplate,
    markSaved,
    goToStep,
    goNext,
    goBack,
    handleStep1Next,
  };
}
