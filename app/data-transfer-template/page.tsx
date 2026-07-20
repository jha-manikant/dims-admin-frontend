"use client";

import PageHeader from "@/components/common/PageHeader";
import { Stepper } from "@/components/common/Stepper";
import DataTransferTemplateDT from "@/components/data-transfer-template/DataTransferTemplateDT";
import { TEMPLATE_WIZARD_STEPS } from "@/components/data-transfer-template/dataTransferTemplateUtils";
import { useTemplateWizard } from "@/components/data-transfer-template/hooks/useTemplateWizard";
import MapDataPointsStep from "@/components/data-transfer-template/steps/MapDataPointsStep";
import TemplateDetailsStep from "@/components/data-transfer-template/steps/TemplateDetailsStep";
import UploadDataFilesStep from "@/components/data-transfer-template/steps/UploadDataFilesStep";
import UploadMappingFileStep from "@/components/data-transfer-template/steps/UploadMappingFileStep";

function DataTransferTemplatePage() {
  const {
    currentStep,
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
  } = useTemplateWizard();

  return (
    <div>
      <PageHeader pageTitle="Data Transfer Template" />

      <div className="mb-8 px-2">
        <Stepper steps={TEMPLATE_WIZARD_STEPS} currentStep={currentStep} />
      </div>

      <div className="mb-8">
        {currentStep === 1 && (
          <TemplateDetailsStep
            onNext={handleStep1Next}
            defaultValues={templateDetails}
          />
        )}
        {currentStep === 2 && (
          <UploadDataFilesStep
            uploadedFiles={uploadedFiles}
            onAddFiles={addUploadedFiles}
            onRemoveFile={removeUploadedFile}
            onBack={goBack}
            onNext={goNext}
          />
        )}
        {currentStep === 3 && (
          <MapDataPointsStep
            docketType={templateDetails?.docketType}
            uploadedFiles={uploadedFiles}
            mappings={mappings}
            onMappingsChange={setMappings}
            onBack={goBack}
            onNext={goNext}
          />
        )}
        {currentStep === 4 && (
          <UploadMappingFileStep
            docketType={templateDetails?.docketType}
            mappingFiles={mappingFiles}
            setMappingFiles={setMappingFiles}
            rows={valueMappingRows}
            setRows={setValueMappingRows}
            onBack={goBack}
            onSave={saveTemplate}
          />
        )}
      </div>

      {/* The Template List is shown alongside Step 1 only. */}
      {currentStep === 1 && (
        <DataTransferTemplateDT
          data={templates}
          onDataChange={setTemplates}
          onAdd={() => goToStep(1)}
        />
      )}
    </div>
  );
}

export default DataTransferTemplatePage;
