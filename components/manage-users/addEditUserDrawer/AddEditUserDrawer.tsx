"use client";

import FormCheckbox from "@/components/common/form/FormCheckbox";
import FormDateInput from "@/components/common/form/FormDateInput";
import FormInput from "@/components/common/form/FormInput";
import FormRadioGroup from "@/components/common/form/FormRadioGroup";
import FormSelect from "@/components/common/form/FormSelect";
import FormTextarea from "@/components/common/form/FormTextarea";
import { SlideDialog } from "@/components/common/SideDialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  DEFAULT_PERMISSION_ROLES,
  FUNCTIONS_PERMISSIONS,
  PAGE_PERMISSION_SECTIONS,
} from "./permissionsConfig";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ManageUserFormValues {
  // Step 1 — User Details
  firstName: string;
  lastName: string;
  city: string;
  email: string;
  state: string;
  faxNumber: string;
  postalCode: string;
  phone: string;
  contactAddress: string;
  role: string;
  hireDate: Date | undefined;
  terminationDate: Date | undefined;
  analyticsLicenseType: string;
  // Step 2 — Permissions
  canUseNformApp: string;
  attendStaffing: string;
  canLoginSystem: string;
  continuesInDropdowns: string;
  openSearchEnabled: string;
  sendWelcomeEmail: string;
  // Step 2 — Login permissions (shown when canLoginSystem = "yes")
  defaultPermission: string;
  pagePermissions: Record<string, Record<string, boolean>>;
  functionPermissions: Record<string, string>;
  // Step 3 — Courts
  selectedCourts: string[];
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  defaultValues?: Partial<ManageUserFormValues>;
  mode: "add" | "edit";
}

// ─── Static data ─────────────────────────────────────────────────────────────

const US_STATES = [
  { label: "Alabama", value: "AL" },
  { label: "Alaska", value: "AK" },
  { label: "Arizona", value: "AZ" },
  { label: "Arkansas", value: "AR" },
  { label: "California", value: "CA" },
  { label: "Colorado", value: "CO" },
  { label: "Connecticut", value: "CT" },
  { label: "Delaware", value: "DE" },
  { label: "Florida", value: "FL" },
  { label: "Georgia", value: "GA" },
  { label: "Hawaii", value: "HI" },
  { label: "Idaho", value: "ID" },
  { label: "Illinois", value: "IL" },
  { label: "Indiana", value: "IN" },
  { label: "Iowa", value: "IA" },
  { label: "Kansas", value: "KS" },
  { label: "Kentucky", value: "KY" },
  { label: "Louisiana", value: "LA" },
  { label: "Maine", value: "ME" },
  { label: "Maryland", value: "MD" },
  { label: "Massachusetts", value: "MA" },
  { label: "Michigan", value: "MI" },
  { label: "Minnesota", value: "MN" },
  { label: "Mississippi", value: "MS" },
  { label: "Missouri", value: "MO" },
  { label: "Montana", value: "MT" },
  { label: "Nebraska", value: "NE" },
  { label: "Nevada", value: "NV" },
  { label: "New Hampshire", value: "NH" },
  { label: "New Jersey", value: "NJ" },
  { label: "New Mexico", value: "NM" },
  { label: "New York", value: "NY" },
  { label: "North Carolina", value: "NC" },
  { label: "North Dakota", value: "ND" },
  { label: "Ohio", value: "OH" },
  { label: "Oklahoma", value: "OK" },
  { label: "Oregon", value: "OR" },
  { label: "Pennsylvania", value: "PA" },
  { label: "Rhode Island", value: "RI" },
  { label: "South Carolina", value: "SC" },
  { label: "South Dakota", value: "SD" },
  { label: "Tennessee", value: "TN" },
  { label: "Texas", value: "TX" },
  { label: "Utah", value: "UT" },
  { label: "Vermont", value: "VT" },
  { label: "Virginia", value: "VA" },
  { label: "Washington", value: "WA" },
  { label: "West Virginia", value: "WV" },
  { label: "Wisconsin", value: "WI" },
  { label: "Wyoming", value: "WY" },
];

const ROLE_OPTIONS = [
  { label: "Agency/Provider", value: "Agency/Provider" },
  { label: "Judge", value: "Judge" },
  { label: "Supervisor", value: "Supervisor" },
  { label: "Drug Court Coordinator", value: "Drug Court Coordinator" },
  { label: "Case Manager", value: "Case Manager" },
  { label: "DIMS Coordinator", value: "DIMS Coordinator" },
];

const ANALYTICS_LICENSE_OPTIONS = [
  { label: "Full License", value: "full" },
  { label: "View Only", value: "view" },
  { label: "None", value: "none" },
];

const YES_NO = [
  { label: "Yes", value: "yes" },
  { label: "No", value: "no" },
];

const TREATMENT_COURTS = [
  "1st JD Adult Treatment Court - Rio Arriba, NM",
  "1st JD Drug Court - Santa Fe, NM",
  "1st JD DWI Treatment Court - Santa Fe Magistrate, NM",
  "1st JD Mental Health Treatment Court Santa Fe, NM",
  "1st Judicial Behavioral Health Court, MT",
  "1st Judicial Demo Court",
  "1st Judicial District Family Treatment Court, Helena, MT",
  "1st Judicial District Treatment Court, Helena, MT",
  "2nd JD Adult Treatment Court, NM",
  "2nd JD Family Reunification Treatment Court, NM",
  "2nd JD Felony DWI Treatment Court, NM",
  "2nd JD Juvenile Treatment Court, NM",
  "2nd JD Mental Health Treatment Court, NM",
  "2nd JD Training Court",
  "3rd JD Adult Treatment Court - Dona Ana, NM",
  "3rd JD DWI Treatment Court - Dona Ana Las Cruces Municipal, NM",
  "3rd JD DWI Treatment Court - Dona Ana Magistrate",
  "3rd JD Family Treatment NM - Dona Ana, NM",
  "3rd JD Juvenile Treatment Court - Dona Ana",
  "3rd JD Veterans Treatment NM - Dona Ana, NM",
  "4th JD Adult Treatment Court - San Miguel, NM",
  "4th JD DWI Treatment Court - San Miguel Magistrate",
];

// ─── Step indicator ───────────────────────────────────────────────────────────

const STEPS = [
  { number: 1, label: "User", description: "User Details" },
  { number: 2, label: "Permissions", description: "Manage user permissions" },
  { number: 3, label: "Courts", description: "Associate user with Courts" },
];

interface StepIndicatorProps {
  currentStep: number;
  completedSteps: number[];
}

function StepIndicator({ currentStep, completedSteps }: StepIndicatorProps) {
  return (
    <div className="flex border-b">
      {STEPS.map((step, i) => {
        const isCompleted = completedSteps.includes(step.number);
        const isActive = currentStep === step.number;
        return (
          <div
            key={step.number}
            className={cn(
              "flex-1 flex items-center gap-3 px-4 py-3 border-b-2 transition-colors",
              isActive
                ? "border-dims-primary"
                : isCompleted
                ? "border-dims-primary"
                : "border-transparent"
            )}
          >
            <div
              className={cn(
                "flex-none w-7 h-7 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-colors",
                isActive
                  ? "bg-dims-primary border-dims-primary text-white"
                  : isCompleted
                  ? "bg-dims-primary border-dims-primary text-white"
                  : "bg-white border-gray-300 text-gray-400"
              )}
            >
              {isCompleted && !isActive ? (
                <Check className="h-4 w-4" />
              ) : (
                step.number
              )}
            </div>
            <div className="min-w-0">
              <div
                className={cn(
                  "text-sm font-semibold truncate",
                  isActive
                    ? "text-dims-primary"
                    : isCompleted
                    ? "text-gray-800"
                    : "text-gray-400"
                )}
              >
                {step.label}
              </div>
              <div className="text-xs text-gray-400 truncate">
                {step.description}
              </div>
            </div>
            {i < STEPS.length - 1 && (
              <div className="flex-1 h-px bg-gray-200 mx-2" />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const emptyDefaults: ManageUserFormValues = {
  firstName: "",
  lastName: "",
  city: "",
  email: "",
  state: "",
  faxNumber: "",
  postalCode: "",
  phone: "",
  contactAddress: "",
  role: "",
  hireDate: undefined,
  terminationDate: undefined,
  analyticsLicenseType: "",
  canUseNformApp: "",
  attendStaffing: "",
  canLoginSystem: "",
  continuesInDropdowns: "",
  openSearchEnabled: "",
  sendWelcomeEmail: "",
  defaultPermission: "",
  pagePermissions: {},
  functionPermissions: {},
  selectedCourts: [],
};

const formId = "add-edit-manage-user-form";

// ─── Main drawer ──────────────────────────────────────────────────────────────

export default function AddEditUserDrawer({
  isOpen,
  onClose,
  defaultValues,
  mode,
}: Props) {
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [courtSearch, setCourtSearch] = useState("");

  const {
    control,
    handleSubmit,
    reset,
    trigger,
    watch,
    formState: { errors },
  } = useForm<ManageUserFormValues>({
    defaultValues: emptyDefaults,
  });

  const canLoginSystem = watch("canLoginSystem");

  useEffect(() => {
    if (isOpen) {
      reset({ ...emptyDefaults, ...defaultValues });
      setCurrentStep(1);
      setCompletedSteps([]);
      setCourtSearch("");
    }
  }, [isOpen, defaultValues, reset]);

  const handleClose = () => {
    reset(emptyDefaults);
    setCurrentStep(1);
    setCompletedSteps([]);
    setCourtSearch("");
    onClose();
  };

  const handleNext = async () => {
    if (currentStep === 1) {
      const valid = await trigger(["firstName", "lastName", "email", "role"]);
      if (!valid) return;
    }
    setCompletedSteps((prev) =>
      prev.includes(currentStep) ? prev : [...prev, currentStep]
    );
    setCurrentStep((s) => s + 1);
  };

  const handleBack = () => setCurrentStep((s) => s - 1);

  const onSubmit = (data: ManageUserFormValues) => {
    console.log("Submitted:", data);
    handleClose();
  };

  const isLastStep = currentStep === STEPS.length;

  const footerActions = (
    <>
      <Button type="button" variant="outline" onClick={handleClose}>
        Cancel
      </Button>
      {currentStep > 1 && (
        <Button type="button" variant="outline" onClick={handleBack}>
          Back
        </Button>
      )}
      {isLastStep ? (
        <Button type="button" onClick={handleSubmit(onSubmit)}>
          {mode === "add" ? "Finish" : "Update"}
        </Button>
      ) : (
        <Button type="button" onClick={handleNext}>
          Next
        </Button>
      )}
    </>
  );

  return (
    <SlideDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={mode === "add" ? "Add Users" : "Edit User"}
      width="max-w-4xl"
      footerActions={footerActions}
    >
      {/* Step indicator sits above the scrollable content area */}
      <StepIndicator
        currentStep={currentStep}
        completedSteps={completedSteps}
      />

      <form id={formId} onSubmit={(e) => e.preventDefault()} className="pt-6">
        {/* ── Step 1: User Details ── */}
        {currentStep === 1 && (
          <div className="flex flex-col gap-6">
            <h3 className="text-base font-semibold text-gray-800">Users</h3>

            <div className="grid grid-cols-2 gap-x-6 gap-y-5">
              {/* Row 1: First Name / Last Name */}
              <Controller
                control={control}
                name="firstName"
                rules={{ required: "First name is required" }}
                render={({ field }) => (
                  <FormInput
                    label="First Name"
                    required
                    error={errors.firstName?.message}
                    {...field}
                  />
                )}
              />
              <Controller
                control={control}
                name="lastName"
                rules={{ required: "Last name is required" }}
                render={({ field }) => (
                  <FormInput
                    label="Last Name"
                    required
                    error={errors.lastName?.message}
                    {...field}
                  />
                )}
              />

              {/* Row 2: City / Email */}
              <Controller
                control={control}
                name="city"
                render={({ field }) => <FormInput label="City" {...field} />}
              />
              <Controller
                control={control}
                name="email"
                rules={{
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Invalid email address",
                  },
                }}
                render={({ field }) => (
                  <FormInput
                    label="Email"
                    type="email"
                    required
                    error={errors.email?.message}
                    {...field}
                  />
                )}
              />

              {/* Row 3: State / Fax Number */}
              <Controller
                control={control}
                name="state"
                render={({ field }) => (
                  <FormSelect
                    label="State"
                    options={US_STATES}
                    value={field.value}
                    onValueChange={field.onChange}
                    placeholder="Select state"
                  />
                )}
              />
              <Controller
                control={control}
                name="faxNumber"
                render={({ field }) => (
                  <FormInput label="Fax Number" {...field} />
                )}
              />

              {/* Row 4: Postal Code / Phone */}
              <Controller
                control={control}
                name="postalCode"
                rules={{
                  pattern: {
                    value: /^\d{5}(-\d{4})?$/,
                    message: "Invalid postal code",
                  },
                }}
                render={({ field }) => (
                  <FormInput
                    label="Postal Code"
                    error={errors.postalCode?.message}
                    {...field}
                  />
                )}
              />
              <Controller
                control={control}
                name="phone"
                render={({ field }) => (
                  <FormInput label="Phone" type="tel" {...field} />
                )}
              />

              {/* Row 5: Contact Address — full width */}
              <div className="col-span-2">
                <Controller
                  control={control}
                  name="contactAddress"
                  render={({ field }) => (
                    <FormTextarea label="Contact Address" rows={3} {...field} />
                  )}
                />
              </div>

              {/* Row 6: Role / Hire Date / Termination Date */}
              <Controller
                control={control}
                name="role"
                rules={{ required: "Role is required" }}
                render={({ field }) => (
                  <FormSelect
                    label="Role"
                    required
                    options={ROLE_OPTIONS}
                    value={field.value}
                    onValueChange={field.onChange}
                    placeholder="Select"
                    error={errors.role?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="hireDate"
                render={({ field }) => (
                  <FormDateInput
                    label="Hire Date"
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {/* Termination Date pushed to next row, col-span aligned */}
              <Controller
                control={control}
                name="terminationDate"
                render={({ field }) => (
                  <FormDateInput
                    label="Termination Date"
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />

              {/* Analytics License Configuration */}
              <div className="col-span-2 pt-2">
                <h3 className="text-base font-semibold text-gray-800 mb-4">
                  Analytics License Configuration
                </h3>
                <Controller
                  control={control}
                  name="analyticsLicenseType"
                  render={({ field }) => (
                    <FormSelect
                      label="Analytics License Type"
                      options={ANALYTICS_LICENSE_OPTIONS}
                      value={field.value}
                      onValueChange={field.onChange}
                      placeholder="Select License Type"
                    />
                  )}
                />
              </div>
            </div>
          </div>
        )}

        {/* ── Step 2: Permissions ── */}
        {currentStep === 2 && (
          <div className="flex flex-col gap-6">
            <h3 className="text-base font-semibold text-gray-800">
              Permission
            </h3>

            <div className="grid grid-cols-2 gap-4">
              {(
                [
                  { name: "canUseNformApp", label: "Can user use Nform App?" },
                  {
                    name: "attendStaffing",
                    label: "Is this User going to attend staffing or not?",
                  },
                  {
                    name: "canLoginSystem",
                    label: "Can user login into System?",
                  },
                  {
                    name: "continuesInDropdowns",
                    label: "User continues to appear in dropdowns?",
                  },
                  {
                    name: "openSearchEnabled",
                    label: "Is Open Search Enabled?",
                  },
                  { name: "sendWelcomeEmail", label: "Send Welcome Email?" },
                ] as const
              ).map(({ name, label }) => (
                <Controller
                  key={name}
                  control={control}
                  name={name}
                  render={({ field }) => (
                    <div className="w-full rounded-md border border-gray-200 px-4 py-3 flex items-center justify-between gap-4">
                      <span className="text-sm text-gray-700 leading-snug">
                        {label}
                      </span>
                      <FormRadioGroup
                        options={YES_NO}
                        value={field.value}
                        onChange={field.onChange}
                      />
                    </div>
                  )}
                />
              ))}
            </div>

            {/* ── Login Permission Details (shown when canLoginSystem = yes) ── */}
            {canLoginSystem === "yes" && (
              <>
                <hr className="border-gray-200" />

                {/* Default Permission + Page Permission side by side */}
                <div className="grid grid-cols-[280px_1fr] gap-6">
                  {/* Left: Default Permission */}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-800 mb-3">
                      Default Permission
                    </h4>
                    <Controller
                      control={control}
                      name="defaultPermission"
                      render={({ field }) => (
                        <FormRadioGroup
                          options={DEFAULT_PERMISSION_ROLES.map((r) => ({
                            label: r,
                            value: r,
                          }))}
                          value={field.value}
                          onChange={field.onChange}
                          inline={false}
                        />
                      )}
                    />
                  </div>

                  {/* Right: Page Permission + Functions */}
                  <div className="flex flex-col gap-6">
                    <h4 className="text-sm font-semibold text-gray-800">
                      Page Permission{" "}
                      <span className="text-gray-400 font-normal text-xs">
                        (Delete will automatically grant View permission)
                      </span>
                    </h4>

                    {PAGE_PERMISSION_SECTIONS.map((section) => (
                      <div key={section.title}>
                        <div className="grid grid-cols-[1fr_60px_60px_60px_60px] bg-dims-primary text-white text-xs font-semibold rounded-t-md">
                          <div className="px-3 py-2">{section.title}</div>
                          <div className="px-2 py-2 text-center">View</div>
                          <div className="px-2 py-2 text-center">Add</div>
                          <div className="px-2 py-2 text-center">Edit</div>
                          <div className="px-2 py-2 text-center">Delete</div>
                        </div>
                        {section.pages.map((entry, idx) => (
                          <div
                            key={entry.page}
                            className={cn(
                              "grid grid-cols-[1fr_60px_60px_60px_60px] items-center border-x border-b border-gray-200 text-sm",
                              idx === 0 && "border-t-0",
                              idx === section.pages.length - 1 && "rounded-b-md"
                            )}
                          >
                            <div className="px-3 py-2 text-gray-700">
                              {entry.page}
                            </div>
                            {(["view", "add", "edit", "delete"] as const).map(
                              (action) => (
                                <div
                                  key={action}
                                  className="flex justify-center py-2"
                                >
                                  {entry.actions.includes(action) ? (
                                    <Controller
                                      control={control}
                                      name={`pagePermissions.${entry.page}.${action}`}
                                      render={({ field }) => (
                                        <FormCheckbox
                                          checked={!!field.value}
                                          onCheckedChange={field.onChange}
                                        />
                                      )}
                                    />
                                  ) : null}
                                </div>
                              )
                            )}
                          </div>
                        ))}
                      </div>
                    ))}

                    {/* Functions */}
                    <div>
                      <div className="grid grid-cols-[1fr_120px] bg-dims-primary text-white text-xs font-semibold rounded-t-md">
                        <div className="px-3 py-2">Functions</div>
                        <div className="px-2 py-2 text-center">Permission</div>
                      </div>
                      {FUNCTIONS_PERMISSIONS.map((fn, idx) => (
                        <div
                          key={fn}
                          className={cn(
                            "grid grid-cols-[1fr_120px] items-center border-x border-b border-gray-200 text-sm",
                            idx === FUNCTIONS_PERMISSIONS.length - 1 &&
                              "rounded-b-md"
                          )}
                        >
                          <div className="px-3 py-2 text-gray-700">{fn}</div>
                          <div className="flex justify-center py-2">
                            <Controller
                              control={control}
                              name={`functionPermissions.${fn}`}
                              render={({ field }) => (
                                <FormRadioGroup
                                  options={YES_NO}
                                  value={field.value || "no"}
                                  onChange={field.onChange}
                                />
                              )}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── Step 3: Courts ── */}
        {currentStep === 3 && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-800">
                Manage Treatment Courts
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Search:</span>
                <input
                  type="text"
                  value={courtSearch}
                  onChange={(e) => setCourtSearch(e.target.value)}
                  className="h-8 px-2 rounded-md border border-gray-300 text-sm outline-none focus:border-dims-primary focus:ring-1 focus:ring-dims-primary w-44"
                />
              </div>
            </div>

            <Controller
              control={control}
              name="selectedCourts"
              render={({ field }) => {
                const filtered = TREATMENT_COURTS.filter((c) =>
                  c.toLowerCase().includes(courtSearch.toLowerCase())
                );
                const toggleCourt = (court: string) => {
                  const current = field.value ?? [];
                  field.onChange(
                    current.includes(court)
                      ? current.filter((c) => c !== court)
                      : [...current, court]
                  );
                };

                return (
                  <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                    {filtered.map((court) => {
                      const checked = (field.value ?? []).includes(court);
                      return (
                        <FormCheckbox
                          key={court}
                          label={court}
                          checked={checked}
                          onCheckedChange={() => toggleCourt(court)}
                        />
                      );
                    })}
                  </div>
                );
              }}
            />
          </div>
        )}
      </form>
    </SlideDialog>
  );
}
