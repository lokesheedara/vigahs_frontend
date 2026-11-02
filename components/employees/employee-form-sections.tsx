"use client"

import * as React from "react"
import { Controller, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form"

import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, type SelectOption } from "@/components/ui/select"
import { Field } from "@/components/shared/field"
import {
  TEXT_LIMITS,
  type EmployeeFormValues,
  type EmployeeInputName,
} from "@/components/employees/employee-form-schema"
import { TRAININGS, type TrainingCode } from "@/src/types/domain"

export const NATIONALITY_LIST_ID = "emp-nationalities"

interface InputDef {
  name: EmployeeInputName
  label: string
  type?: "text" | "email" | "tel" | "date"
  placeholder?: string
  hint?: string
  /** Backed by the nationality suggestions `<datalist>`. */
  suggestions?: boolean
}

interface SectionDef {
  id: string
  title: string
  fields: readonly InputDef[]
}

/** Text/date inputs per section; the name, branch, status and trainings are bespoke. */
const PERSONAL_FIELDS: readonly InputDef[] = [
  { name: "email", label: "Email", type: "email", placeholder: "name@company.com" },
  { name: "handphone", label: "Handphone", type: "tel", placeholder: "e.g. 9644 5372" },
  { name: "nationality", label: "Nationality", placeholder: "e.g. Indian", suggestions: true },
  { name: "arrival_date", label: "Date of arrival (DOA)", type: "date" },
  { name: "date_of_birth", label: "Date of birth", type: "date" },
  {
    name: "joining_date",
    label: "Joining date",
    type: "date",
    hint: "Optional. Defaults to today when adding.",
  },
]

const PASS_SECTIONS: readonly SectionDef[] = [
  {
    id: "work-pass",
    title: "Work pass & ID",
    fields: [
      { name: "fin_no", label: "FIN no." },
      { name: "work_permit_no", label: "Work permit no." },
      { name: "work_permit_expiry", label: "Work permit expiry", type: "date" },
      { name: "passport_no", label: "Passport no." },
      { name: "passport_expiry", label: "Passport expiry", type: "date" },
    ],
  },
  {
    id: "safety-cards",
    title: "Safety cards",
    fields: [
      { name: "cg_pass_date", label: "C&G pass date", type: "date" },
      { name: "security_bond_expiry", label: "Security bond expiry", type: "date" },
      { name: "ssic_assessment_date", label: "SCCC/SSIC date of assessment", type: "date" },
      { name: "ssic_g_no", label: "SSSC/SSIC-G no." },
      { name: "ssic_expiry", label: "SSIC expiry", type: "date" },
      { name: "ssic_h_no", label: "SSIC-H no." },
      { name: "ssic_h_expiry", label: "SSIC-H expiry", type: "date" },
    ],
  },
]

const GRID = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"

interface SharedProps {
  register: UseFormRegister<EmployeeFormValues>
  errors: FieldErrors<EmployeeFormValues>
  disabled: boolean
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-3">
      <legend className="mb-1 text-xs font-semibold tracking-wide text-sea uppercase">
        {title}
      </legend>
      {children}
    </fieldset>
  )
}

function limitFor(name: EmployeeInputName): number | undefined {
  return name in TEXT_LIMITS ? TEXT_LIMITS[name as keyof typeof TEXT_LIMITS] : undefined
}

function InputField({ def, register, errors, disabled }: SharedProps & { def: InputDef }) {
  const id = `emp-${def.name}`
  return (
    <Field label={def.label} htmlFor={id} error={errors[def.name]?.message} hint={def.hint}>
      <Input
        id={id}
        type={def.type ?? "text"}
        placeholder={def.placeholder}
        maxLength={limitFor(def.name)}
        list={def.suggestions ? NATIONALITY_LIST_ID : undefined}
        disabled={disabled}
        aria-invalid={Boolean(errors[def.name])}
        {...register(def.name)}
      />
    </Field>
  )
}

function FieldGrid({ fields, ...shared }: SharedProps & { fields: readonly InputDef[] }) {
  return (
    <div className={GRID}>
      {fields.map((def) => (
        <InputField key={def.name} def={def} {...shared} />
      ))}
    </div>
  )
}

interface PersonalSectionProps extends SharedProps {
  control: Control<EmployeeFormValues>
  /** Branch choices for a root admin adding someone; omit when the branch is fixed. */
  branchOptions?: SelectOption[]
  /** Edit mode adds the active toggle. */
  showActive: boolean
  nationalitySuggestions: readonly string[]
}

export function PersonalSection({
  control,
  branchOptions,
  showActive,
  nationalitySuggestions,
  ...shared
}: PersonalSectionProps) {
  const { register, errors, disabled } = shared
  return (
    <FormSection title="Personal">
      <div className={GRID}>
        <Field
          label="Full name"
          htmlFor="emp-name"
          error={errors.full_name?.message}
          required
          className="sm:col-span-2 lg:col-span-1"
        >
          <Input
            id="emp-name"
            placeholder="e.g. Jingga bin Eyai"
            disabled={disabled}
            aria-invalid={Boolean(errors.full_name)}
            {...register("full_name")}
          />
        </Field>
        {branchOptions && (
          <Field label="Branch" htmlFor="emp-branch" error={errors.branch_id?.message} required>
            <Controller
              control={control}
              name="branch_id"
              render={({ field }) => (
                <Select
                  id="emp-branch"
                  items={branchOptions}
                  value={field.value || null}
                  onValueChange={field.onChange}
                  placeholder={branchOptions.length ? "Select a branch" : "No active branches"}
                  disabled={disabled || branchOptions.length === 0}
                  aria-invalid={Boolean(errors.branch_id)}
                />
              )}
            />
          </Field>
        )}
        {PERSONAL_FIELDS.map((def) => (
          <InputField key={def.name} def={def} {...shared} />
        ))}
      </div>
      <datalist id={NATIONALITY_LIST_ID}>
        {nationalitySuggestions.map((nationality) => (
          <option key={nationality} value={nationality} />
        ))}
      </datalist>
      {showActive && (
        <Controller
          control={control}
          name="is_active"
          render={({ field }) => (
            <div className="flex items-center gap-2">
              <Checkbox
                id="emp-active"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                disabled={disabled}
              />
              <Label htmlFor="emp-active" className="font-normal">
                Active (still working with the company)
              </Label>
            </div>
          )}
        />
      )}
    </FormSection>
  )
}

export function PassSections(shared: SharedProps) {
  return (
    <>
      {PASS_SECTIONS.map((section) => (
        <FormSection key={section.id} title={section.title}>
          <FieldGrid fields={section.fields} {...shared} />
        </FormSection>
      ))}
    </>
  )
}

function toggleTraining(
  current: readonly TrainingCode[],
  code: TrainingCode,
  checked: boolean,
): TrainingCode[] {
  const without = current.filter((held) => held !== code)
  return checked ? [...without, code] : without
}

export function TrainingSection({
  control,
  disabled,
}: {
  control: Control<EmployeeFormValues>
  disabled: boolean
}) {
  return (
    <FormSection title="Training">
      <Controller
        control={control}
        name="trainings"
        render={({ field }) => (
          <div className={GRID}>
            {TRAININGS.map((training) => (
              <div key={training.code} className="flex items-center gap-2">
                <Checkbox
                  id={`emp-training-${training.code}`}
                  checked={field.value.includes(training.code)}
                  onCheckedChange={(checked) =>
                    field.onChange(toggleTraining(field.value, training.code, checked === true))
                  }
                  disabled={disabled}
                />
                <Label htmlFor={`emp-training-${training.code}`} className="font-normal">
                  {training.label}
                </Label>
              </div>
            ))}
          </div>
        )}
      />
    </FormSection>
  )
}
