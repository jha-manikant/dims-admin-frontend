"use client";

import FormInput from "@/components/common/form/FormInput";
import FormSelect from "@/components/common/form/FormSelect";
import FormToggle from "@/components/common/form/FormToggle";
import { SectionCard, SubSection } from "@/components/common/SectionCard";
import { SlideDialog } from "@/components/common/SideDialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ALIAS_QUICK_BOOKS_OPTIONS,
  BILLING_STATUS_OPTIONS,
  COUNTY_OPTIONS,
  COURT_CODE_OPTIONS,
  DOCKET_NAMES,
  LCMS_LAB_OPTIONS,
  MFA_TYPE_OPTIONS,
  STATE_OPTIONS,
  emptyCourtDefaults,
  type TreatmentCourt,
} from "./courtFormTypes";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  mode: "add" | "edit";
  defaultValues?: Partial<TreatmentCourt>;
}

const FORM_ID = "add-edit-court-form";

export default function AddEditCourtDrawer({
  isOpen,
  onClose,
  mode,
  defaultValues,
}: Props) {
  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<TreatmentCourt>({
    defaultValues: emptyCourtDefaults,
  });

  const mfaEnabled = watch("mfa");
  const uid1Enabled = watch("uid1");
  const uid2Enabled = watch("uid2");
  const automatedCaseNumberEnabled = watch("automatedCaseNumber");
  const isLCMSLabActiveEnabled = watch("isLCMSLabActive");

  useEffect(() => {
    if (isOpen) {
      reset({ ...emptyCourtDefaults, ...defaultValues });
    }
  }, [isOpen, defaultValues, reset]);

  const handleClose = () => {
    reset(emptyCourtDefaults);
    onClose();
  };

  const onSubmit = (data: TreatmentCourt) => {
    console.log("Submitted court:", data);
    handleClose();
  };

  return (
    <SlideDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={mode === "add" ? "Add Court" : "Edit Court"}
      width="max-w-4xl"
      footerActions={
        <>
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID}>
            {mode === "add" ? "Save" : "Update"}
          </Button>
        </>
      }
    >
      <form
        id={FORM_ID}
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-5"
      >
        {/* ── Basic Information ─────────────────────────────────────────── */}
        <SectionCard title="Basic Information">
          <div className="grid grid-cols-3 gap-x-4 gap-y-4">
            <Controller
              control={control}
              name="courtName"
              rules={{ required: "Court Name is required" }}
              render={({ field }) => (
                <FormInput
                  label="Court Name"
                  required
                  placeholder="Court Name"
                  error={errors.courtName?.message}
                  {...field}
                />
              )}
            />
            <Controller
              control={control}
              name="address1"
              rules={{ required: "Address 1 is required" }}
              render={({ field }) => (
                <FormInput
                  label="Address 1"
                  required
                  placeholder="Address 1"
                  error={errors.address1?.message}
                  {...field}
                />
              )}
            />
            <Controller
              control={control}
              name="address2"
              render={({ field }) => (
                <FormInput
                  label="Address 2"
                  placeholder="Address 2"
                  {...field}
                />
              )}
            />

            <Controller
              control={control}
              name="state"
              rules={{ required: "State is required" }}
              render={({ field }) => (
                <FormSelect
                  label="State"
                  required
                  placeholder="Select State"
                  options={STATE_OPTIONS}
                  value={field.value}
                  onValueChange={field.onChange}
                  error={errors.state?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="county"
              rules={{ required: "County is required" }}
              render={({ field }) => (
                <FormSelect
                  label="County"
                  required
                  placeholder="Select County"
                  options={COUNTY_OPTIONS}
                  value={field.value}
                  onValueChange={field.onChange}
                  error={errors.county?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="city"
              rules={{ required: "City is required" }}
              render={({ field }) => (
                <FormInput
                  label="City"
                  required
                  placeholder="City"
                  error={errors.city?.message}
                  {...field}
                />
              )}
            />

            <Controller
              control={control}
              name="zipcode"
              rules={{ required: "Zipcode is required" }}
              render={({ field }) => (
                <FormInput
                  label="Zipcode"
                  required
                  placeholder="Zipcode"
                  error={errors.zipcode?.message}
                  {...field}
                />
              )}
            />
          </div>
        </SectionCard>

        {/* ── Dockets ───────────────────────────────────────────────────── */}
        <SectionCard title="Dockets">
          <div className="rounded-md border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="grid grid-cols-[200px_1fr_1fr_1fr_140px] gap-3 items-center px-3 py-2 bg-gray-50 border-b border-gray-200">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Docket
              </span>
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Alias
              </span>
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Alias Quick Books
              </span>
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Billing Status
              </span>
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Group ID
              </span>
            </div>

            {/* Rows */}
            {DOCKET_NAMES.map((docketName, idx) => (
              <div
                key={docketName}
                className={`grid grid-cols-[200px_1fr_1fr_1fr_140px] gap-3 items-center px-3 py-2 ${
                  idx % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Controller
                    control={control}
                    name={`dockets.${docketName}.enabled`}
                    render={({ field }) => (
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                  <span className="text-sm font-medium text-gray-800 truncate">
                    {docketName}
                  </span>
                </div>

                <Controller
                  control={control}
                  name={`dockets.${docketName}.alias`}
                  render={({ field }) => (
                    <FormInput placeholder="Type Here" {...field} />
                  )}
                />

                <Controller
                  control={control}
                  name={`dockets.${docketName}.aliasQuickBooks`}
                  render={({ field }) => (
                    <FormSelect
                      placeholder="Select"
                      options={ALIAS_QUICK_BOOKS_OPTIONS}
                      value={field.value}
                      onValueChange={field.onChange}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name={`dockets.${docketName}.billingStatus`}
                  render={({ field }) => (
                    <FormSelect
                      placeholder="Select"
                      options={BILLING_STATUS_OPTIONS}
                      value={field.value}
                      onValueChange={field.onChange}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name={`dockets.${docketName}.groupId`}
                  render={({ field }) => (
                    <FormInput placeholder="Group ID" {...field} />
                  )}
                />
              </div>
            ))}
          </div>
        </SectionCard>

        {/* ── Settings ──────────────────────────────────────────────────── */}
        <SectionCard title="Settings">
          <div className="flex flex-col gap-6">
            {/* App & Security */}
            <SubSection title="App & Security">
              <div className="grid grid-cols-3 gap-x-4 gap-y-4">
                <Controller
                  control={control}
                  name="participantAppActive"
                  render={({ field }) => (
                    <FormToggle
                      label="Participant App Active"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="mfa"
                  render={({ field }) => (
                    <FormToggle
                      label="MFA"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
                {mfaEnabled && (
                  <Controller
                    control={control}
                    name="mfaType"
                    rules={{
                      required: mfaEnabled ? "MFA Type is required" : false,
                    }}
                    render={({ field }) => (
                      <FormSelect
                        label="MFA Type"
                        required
                        placeholder="Select MFA Type"
                        options={MFA_TYPE_OPTIONS}
                        value={field.value}
                        onValueChange={field.onChange}
                        error={errors.mfaType?.message}
                      />
                    )}
                  />
                )}
              </div>
            </SubSection>

            <hr className="border-gray-100" />

            {/* Identifiers */}
            <SubSection title="Identifiers">
              <div className="grid grid-cols-3 gap-x-4 gap-y-4">
                <div className="flex flex-col gap-3">
                  <Controller
                    control={control}
                    name="uid1"
                    render={({ field }) => (
                      <FormToggle
                        label="UID 1"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                  {uid1Enabled && (
                    <Controller
                      control={control}
                      name="uid1Name"
                      render={({ field }) => (
                        <FormInput placeholder="UID 1 Name" {...field} />
                      )}
                    />
                  )}
                </div>
                <div className="flex flex-col gap-3">
                  <Controller
                    control={control}
                    name="uid2"
                    render={({ field }) => (
                      <FormToggle
                        label="UID 2"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                  {uid2Enabled && (
                    <Controller
                      control={control}
                      name="uid2Name"
                      render={({ field }) => (
                        <FormInput placeholder="UID 2 Name" {...field} />
                      )}
                    />
                  )}
                </div>
                <Controller
                  control={control}
                  name="hideUIDInStaffReport"
                  render={({ field }) => (
                    <FormToggle
                      label="Hide UID in Staff Report"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      statusText={{ on: "Yes", off: "No" }}
                    />
                  )}
                />
              </div>
            </SubSection>

            <hr className="border-gray-100" />

            {/* Case Management */}
            <SubSection title="Case Management">
              <div className="grid grid-cols-2 gap-x-4 gap-y-4">
                <Controller
                  control={control}
                  name="enableCallingSurvey"
                  render={({ field }) => (
                    <FormToggle
                      label="Enable Calling Survey"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="makeInductionDataEditable"
                  render={({ field }) => (
                    <FormToggle
                      label="Make Induction Data Editable"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="isNoShowPositive"
                  render={({ field }) => (
                    <FormToggle
                      label="Is No Show Positive?"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      statusText={{ on: "Positive", off: "Negative" }}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="skipValidationWhileInduction"
                  render={({ field }) => (
                    <FormToggle
                      label="Skip Validation While Induction"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="parentsHavingCommonChildren"
                  render={({ field }) => (
                    <FormToggle
                      label="Parents Having Common Children"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      statusText={{ on: "Yes", off: "No" }}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="allowDemotion"
                  render={({ field }) => (
                    <FormToggle
                      label="Allow Demotion"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      statusText={{ on: "Yes", off: "No" }}
                    />
                  )}
                />
              </div>

              {/* Automated Case Number + conditional fields */}
              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4">
                <Controller
                  control={control}
                  name="automatedCaseNumber"
                  render={({ field }) => (
                    <FormToggle
                      label="Automated Case Number"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      statusText={{ on: "Yes", off: "No" }}
                    />
                  )}
                />
                {automatedCaseNumberEnabled && (
                  <>
                    <Controller
                      control={control}
                      name="countyForAutoCaseNumber"
                      render={({ field }) => (
                        <FormInput
                          label="County For Auto Case Number"
                          placeholder="County For Auto Case Number"
                          {...field}
                        />
                      )}
                    />
                    <Controller
                      control={control}
                      name="courtCode"
                      render={({ field }) => (
                        <FormSelect
                          label="Court Code"
                          placeholder="Select"
                          options={COURT_CODE_OPTIONS}
                          value={field.value}
                          onValueChange={field.onChange}
                        />
                      )}
                    />
                  </>
                )}
              </div>
            </SubSection>

            <hr className="border-gray-100" />

            {/* Reporting & Display */}
            <SubSection title="Reporting & Display">
              <div className="grid grid-cols-2 gap-x-4 gap-y-4">
                <Controller
                  control={control}
                  name="showCollectionDate"
                  render={({ field }) => (
                    <FormToggle
                      label="Show Collection Date in Testing/Staffing Report"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      statusText={{ on: "Yes", off: "No" }}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="autogeneratedInvoiceNumber"
                  render={({ field }) => (
                    <FormToggle
                      label="Autogenerated Invoice Number"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      statusText={{ on: "Yes", off: "No" }}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="positiveTestDetailsOnReport"
                  render={({ field }) => (
                    <FormToggle
                      label="Positive Test Details on Summary/Staffing Report"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      statusText={{ on: "Yes", off: "No" }}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="makeArrestDateMandatory"
                  render={({ field }) => (
                    <FormToggle
                      label="Make Arrest Date Mandatory"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      statusText={{ on: "Yes", off: "No" }}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="makeMethodOfDeliveryMandatory"
                  render={({ field }) => (
                    <FormToggle
                      label="Make Method of Delivery Mandatory"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      statusText={{ on: "Yes", off: "No" }}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="ssnDisplay"
                  render={({ field }) => (
                    <FormToggle
                      label="SSN Display"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      statusText={{ on: "Yes", off: "No" }}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="enableDischargeReasonNeutralAbscond"
                  render={({ field }) => (
                    <FormToggle
                      label="Enable Discharge Reason — Neutral Abscond"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      statusText={{ on: "Yes", off: "No" }}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="enableMedicalConditionDropdown"
                  render={({ field }) => (
                    <FormToggle
                      label="Enable Medical Condition Dropdown"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      statusText={{ on: "Yes", off: "No" }}
                    />
                  )}
                />
              </div>
            </SubSection>

            <hr className="border-gray-100" />

            {/* Lab & Medication */}
            <SubSection title="Lab & Medication">
              <div className="grid grid-cols-2 gap-x-4 gap-y-4">
                <Controller
                  control={control}
                  name="isLCMSLabActive"
                  render={({ field }) => (
                    <FormToggle
                      label="Is LCMS Lab Active"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      statusText={{ on: "Yes", off: "No" }}
                    />
                  )}
                />
                {isLCMSLabActiveEnabled && (
                  <Controller
                    control={control}
                    name="lcmsLab"
                    rules={{
                      required: isLCMSLabActiveEnabled
                        ? "LCMS Lab is required"
                        : false,
                    }}
                    render={({ field }) => (
                      <FormSelect
                        label="LCMS Lab"
                        required
                        placeholder="Select"
                        options={LCMS_LAB_OPTIONS}
                        value={field.value}
                        onValueChange={field.onChange}
                        error={errors.lcmsLab?.message}
                      />
                    )}
                  />
                )}
                <Controller
                  control={control}
                  name="enableMATMedicationDropdown"
                  render={({ field }) => (
                    <FormToggle
                      label="Enable MAT Medication Dropdown"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      statusText={{ on: "Yes", off: "No" }}
                    />
                  )}
                />
              </div>
            </SubSection>

            <hr className="border-gray-100" />

            {/* Communication */}
            <SubSection title="Communication">
              <div className="grid grid-cols-2 gap-x-4 gap-y-4">
                <Controller
                  control={control}
                  name="enableMessaging"
                  render={({ field }) => (
                    <FormToggle
                      label="Enable Messaging"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      statusText={{ on: "Yes", off: "No" }}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="enablePrivateJournalOption"
                  render={({ field }) => (
                    <FormToggle
                      label="Enable Private Journal Option"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      statusText={{ on: "Yes", off: "No" }}
                    />
                  )}
                />
              </div>
            </SubSection>
          </div>
        </SectionCard>
      </form>
    </SlideDialog>
  );
}
