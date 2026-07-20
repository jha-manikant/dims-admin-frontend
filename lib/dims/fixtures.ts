import type { DropdownDefinition, DropdownValueSet } from "./types";

/**
 * Placeholder dropdown catalog used until the real DIMS dropdown APIs exist.
 *
 * Deliberately includes the same human key ("status") in two different modules
 * with *different* value sets (Probation vs. Intake) to prove the model keys off
 * the opaque `dropdownId` and not the human key — the exact cross-module
 * collision the product owner flagged.
 *
 * When the API lands, these fixtures are dropped and `lib/dims/dropdowns.ts`
 * calls the real endpoints; the shapes below ARE the contract handed to the
 * backend, so keep them faithful.
 */
export const DROPDOWN_DEFINITION_FIXTURES: DropdownDefinition[] = [
  {
    dropdownId: "ddf_probation_status",
    moduleId: "probation",
    moduleName: "Probation",
    dropdownKey: "status",
    label: "Supervision Status",
    valueCount: 3,
  },
  {
    dropdownId: "ddf_intake_status",
    moduleId: "intake",
    moduleName: "Intake",
    dropdownKey: "status",
    label: "Intake Status",
    valueCount: 3,
  },
  {
    dropdownId: "ddf_participant_gender",
    moduleId: "participant",
    moduleName: "Participant",
    dropdownKey: "gender",
    label: "Gender",
    valueCount: 4,
  },
  {
    dropdownId: "ddf_labs_result_type",
    moduleId: "labs",
    moduleName: "Labs",
    dropdownKey: "result_type",
    label: "Result Type",
    valueCount: 3,
  },
  {
    dropdownId: "ddf_probation_risk_level",
    moduleId: "probation",
    moduleName: "Probation",
    dropdownKey: "risk_level",
    label: "Risk Level",
    valueCount: 3,
  },
];

export const DROPDOWN_VALUE_FIXTURES: Record<string, DropdownValueSet> = {
  ddf_probation_status: {
    dropdownId: "ddf_probation_status",
    values: [
      { value: "active", label: "Active" },
      { value: "revoked", label: "Revoked" },
      { value: "completed", label: "Completed" },
    ],
  },
  ddf_intake_status: {
    dropdownId: "ddf_intake_status",
    values: [
      { value: "pending", label: "Pending" },
      { value: "approved", label: "Approved" },
      { value: "rejected", label: "Rejected" },
    ],
  },
  ddf_participant_gender: {
    dropdownId: "ddf_participant_gender",
    values: [
      { value: "male", label: "Male" },
      { value: "female", label: "Female" },
      { value: "non_binary", label: "Non-binary" },
      { value: "undisclosed", label: "Undisclosed" },
    ],
  },
  ddf_labs_result_type: {
    dropdownId: "ddf_labs_result_type",
    values: [
      { value: "positive", label: "Positive" },
      { value: "negative", label: "Negative" },
      { value: "inconclusive", label: "Inconclusive" },
    ],
  },
  ddf_probation_risk_level: {
    dropdownId: "ddf_probation_risk_level",
    values: [
      { value: "low", label: "Low" },
      { value: "medium", label: "Medium" },
      { value: "high", label: "High" },
    ],
  },
};
