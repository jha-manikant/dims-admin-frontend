"use client";

import PageHeader from "@/components/common/PageHeader";
import { Stepper } from "@/components/common/Stepper";
import { useToast } from "@/components/common/toast/useToast";
import DataOnboardingDT from "@/components/data-onboarding/DataOnboardingDT";
import { ONBOARDING_WIZARD_STEPS } from "@/components/data-onboarding/dataOnboardingUtils";
import { useDataOnboardingWizard } from "@/components/data-onboarding/hooks/useDataOnboardingWizard";
import UploadDataStep from "@/components/data-onboarding/steps/UploadDataStep";
import ValidationStep from "@/components/data-onboarding/steps/ValidationStep";

function DataOnboardingPage() {
  const { toastSuccess } = useToast();
  const {
    currentStep,
    entityId,
    setEntityId,
    templateId,
    setTemplateId,
    selectedTemplate,
    uploadedFiles,
    addUploadedFiles,
    removeUploadedFile,
    validation,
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
  } = useDataOnboardingWizard();

  const handleSave = () => {
    if (saveOnboarding()) {
      toastSuccess("Data onboarding saved successfully.");
    }
  };

  return (
    <div>
      <PageHeader pageTitle="Data Onboarding" />

      <div className="mb-8 px-2">
        <Stepper steps={ONBOARDING_WIZARD_STEPS} currentStep={currentStep} />
      </div>

      <div className="mb-8">
        {currentStep === 1 && (
          <UploadDataStep
            entityId={entityId}
            onEntityChange={setEntityId}
            templateId={templateId}
            onTemplateChange={setTemplateId}
            uploadedFiles={uploadedFiles}
            onAddFiles={addUploadedFiles}
            onRemoveFile={removeUploadedFile}
            onValidate={validateFiles}
            isEditing={Boolean(editingId)}
            onCancelEdit={resetWizard}
          />
        )}
        {currentStep === 2 && validation && (
          <ValidationStep
            validation={validation}
            templateName={selectedTemplate?.name ?? "the selected template"}
            canSave={canSave}
            onBack={goBack}
            onRevalidate={revalidate}
            onOverride={overrideErrors}
            onSave={handleSave}
          />
        )}
      </div>

      {/* The Data Onboarding Grid is shown alongside Step 1 only. */}
      {currentStep === 1 && (
        <DataOnboardingDT
          data={records}
          onAdd={resetWizard}
          onEdit={editRecord}
          onReschedule={rescheduleRecord}
          onDelete={deleteRecord}
        />
      )}
    </div>
  );
}

export default DataOnboardingPage;
