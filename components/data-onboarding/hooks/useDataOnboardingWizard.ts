"use client";

import { useCallback, useMemo, useState } from "react";
import {
  DataOnboardingRecord,
  dataOnboardingDummyData,
  ONBOARDING_WIZARD_STEPS,
  OnboardingUploadedFile,
} from "@/components/data-onboarding/dataOnboardingUtils";
import {
  ONBOARDING_ENTITIES,
  ONBOARDING_TEMPLATES,
  ValidationError,
  ValidationResult,
  hasBlockingErrors,
  validateUpload,
} from "@/components/data-onboarding/steps/onboardingValidationUtils";
import { useAuth } from "@/contexts/AuthContext";

const TOTAL_STEPS = ONBOARDING_WIZARD_STEPS.length;

export function useDataOnboardingWizard() {
  const { user } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);

  // ─── Step 1 state ──────────────────────────────────────────────────────────
  const [entityId, setEntityId] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<OnboardingUploadedFile[]>(
    []
  );

  // ─── Step 2 state ──────────────────────────────────────────────────────────
  const [validation, setValidation] = useState<ValidationResult | null>(null);

  // ─── Grid state ────────────────────────────────────────────────────────────
  const [records, setRecords] = useState<DataOnboardingRecord[]>(
    dataOnboardingDummyData
  );
  /** Set while editing an existing record, so Save updates instead of inserting. */
  const [editingId, setEditingId] = useState<string | null>(null);

  const selectedEntity = useMemo(
    () => ONBOARDING_ENTITIES.find((entity) => entity.id === entityId) ?? null,
    [entityId]
  );

  const selectedTemplate = useMemo(
    () =>
      ONBOARDING_TEMPLATES.find((template) => template.id === templateId) ??
      null,
    [templateId]
  );

  const overriddenBy = useMemo(
    () =>
      [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
      user?.email ||
      "You",
    [user]
  );

  /** Step 1 rules: entity, template and at least one file are all required. */
  const canValidate =
    Boolean(entityId) && Boolean(templateId) && uploadedFiles.length > 0;

  const canSave = Boolean(validation) && !hasBlockingErrors(validation!.errors);

  const addUploadedFiles = useCallback((files: OnboardingUploadedFile[]) => {
    setUploadedFiles((prev) => [...prev, ...files]);
    // Files changed, so the previous result no longer describes this upload.
    setValidation(null);
  }, []);

  const removeUploadedFile = useCallback((id: string) => {
    setUploadedFiles((prev) => prev.filter((file) => file.id !== id));
    setValidation(null);
  }, []);

  const goBack = useCallback(
    () => setCurrentStep((step) => Math.max(step - 1, 1)),
    []
  );

  /** Runs Step 1 → Step 2: validates the upload and advances on success. */
  const validateFiles = useCallback(() => {
    if (!selectedTemplate || !canValidate) return;
    setValidation(validateUpload(selectedTemplate, uploadedFiles));
    setCurrentStep(Math.min(2, TOTAL_STEPS));
  }, [selectedTemplate, uploadedFiles, canValidate]);

  /** Re-runs validation in place, e.g. after the user fixes and re-uploads. */
  const revalidate = useCallback(() => {
    if (!selectedTemplate) return;
    setValidation(validateUpload(selectedTemplate, uploadedFiles));
  }, [selectedTemplate, uploadedFiles]);


  const overrideErrors = useCallback(
    (errorIds: string[], reason: string) => {
      const ids = new Set(errorIds);
      const overriddenAt = new Date().toISOString();
      setValidation((prev) =>
        prev
          ? {
              ...prev,
              errors: prev.errors.map((error): ValidationError =>
                ids.has(error.id)
                  ? {
                      ...error,
                      status: "overridden",
                      overrideReason: reason,
                      overriddenBy,
                      overriddenAt,
                    }
                  : error
              ),
            }
          : prev
      );
    },
    [overriddenBy]
  );

  const resetWizard = useCallback(() => {
    setEntityId("");
    setTemplateId("");
    setUploadedFiles([]);
    setValidation(null);
    setEditingId(null);
    setCurrentStep(1);
  }, []);


  const saveOnboarding = useCallback((): boolean => {
    if (!canSave || !selectedEntity || !selectedTemplate) return false;

    if (editingId) {
      setRecords((prev) =>
        prev.map((record) =>
          record.id === editingId
            ? {
                ...record,
                entityName: selectedEntity.name,
                templateAssociated: selectedTemplate.name,
              }
            : record
        )
      );
    } else {
      const newRecord: DataOnboardingRecord = {
        id: `onboarding-${Date.now()}`,
        entityName: selectedEntity.name,
        templateAssociated: selectedTemplate.name,
        status: "scheduled",
        scheduled: new Date().toISOString(),
      };
      setRecords((prev) => [newRecord, ...prev]);
    }

    resetWizard();
    return true;
  }, [canSave, selectedEntity, selectedTemplate, editingId, resetWizard]);

  /** Loads an existing record back into Step 1 for editing. */
  const editRecord = useCallback((record: DataOnboardingRecord) => {
    const entity = ONBOARDING_ENTITIES.find(
      (item) => item.name === record.entityName
    );
    const template = ONBOARDING_TEMPLATES.find(
      (item) => item.name === record.templateAssociated
    );
    setEditingId(record.id);
    setEntityId(entity?.id ?? "");
    setTemplateId(template?.id ?? "");
    setUploadedFiles([]);
    setValidation(null);
    setCurrentStep(1);
  }, []);

  /**
   * Reschedule Run: the already-transferred data is discarded and the record is
   * queued to run again, so it returns to the Scheduled state.
   */
  const rescheduleRecord = useCallback((id: string) => {
    setRecords((prev) =>
      prev.map((record) =>
        record.id === id
          ? {
              ...record,
              status: "scheduled",
              scheduled: new Date().toISOString(),
            }
          : record
      )
    );
  }, []);

  const deleteRecord = useCallback(
    (id: string) => {
      setRecords((prev) => prev.filter((record) => record.id !== id));
      if (editingId === id) resetWizard();
    },
    [editingId, resetWizard]
  );

  return {
    currentStep,
    totalSteps: TOTAL_STEPS,

    entityId,
    setEntityId,
    templateId,
    setTemplateId,
    selectedEntity,
    selectedTemplate,
    uploadedFiles,
    addUploadedFiles,
    removeUploadedFile,

    validation,
    canValidate,
    canSave,
    validateFiles,
    revalidate,
    overrideErrors,

    records,
    editingId,
    saveOnboarding,
    editRecord,
    rescheduleRecord,
    deleteRecord,

    goBack,
    resetWizard,
  };
}
