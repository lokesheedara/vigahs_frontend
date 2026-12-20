"use client"

import * as React from "react"
import { Plus, Trash2 } from "lucide-react"
import { Controller, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, type SelectOption } from "@/components/ui/select"
import { Field } from "@/components/shared/field"
import { isStandardCourse } from "@/components/employees/crew-columns"
import {
  TEXT_LIMITS,
  type EmployeeFormValues,
  type EmployeeInputName,
  type TrainingFormValues,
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
  /** A money amount: decimal keypad on phones. */
  money?: boolean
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
  { name: "application_date", label: "Date of application", type: "date" },
  { name: "date_of_birth", label: "Date of birth", type: "date" },
]

const PASS_SECTIONS: readonly SectionDef[] = [
  {
    id: "work-pass",
    title: "Work pass",
    fields: [
      { name: "fin_no", label: "FIN no." },
      { name: "work_permit_no", label: "Work permit no." },
      { name: "work_permit_issue_date", label: "Work permit issue date", type: "date" },
      { name: "work_permit_expiry", label: "Work permit expiry", type: "date" },
    ],
  },
  {
    id: "passport",
    title: "Passport",
    fields: [
      { name: "passport_no", label: "Passport no." },
      { name: "passport_issue_date", label: "Passport issue date", type: "date" },
      { name: "passport_expiry", label: "Passport expiry", type: "date" },
    ],
  },
  {
    id: "safety-cards",
    title: "Safety cards",
    fields: [
      { name: "cg_pass_date", label: "C&G pass date", type: "date" },
      { name: "security_bond_expiry", label: "Security bond expiry", type: "date" },
      { name: "ssic_issue_date", label: "SSIC/SSSC issue date", type: "date" },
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
        inputMode={def.money ? "decimal" : undefined}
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

/** Rate per hour and daily rate, in the branch's currency. */
export function PaySection({ currency, ...shared }: SharedProps & { currency: string | null }) {
  const hint = currency ? `In ${currency}` : undefined
  return (
    <FormSection title="Pay">
      <FieldGrid
        {...shared}
        fields={[
          { name: "hourly_rate", label: "Rate per hour", placeholder: "e.g. 12.50", money: true, hint },
          { name: "daily_rate", label: "Daily rate", placeholder: "e.g. 100.00", money: true, hint },
        ]}
      />
    </FormSection>
  )
}

const EMPTY_TRAINING: Omit<TrainingFormValues, "course"> = { card_no: "", issue_date: "", expiry_date: "" }

interface TrainingSectionProps {
  control: Control<EmployeeFormValues>
  errors: FieldErrors<EmployeeFormValues>
  disabled: boolean
}

/**
 * Standard courses are ticked; a ticked course, and any other course added by
 * name, takes its card number and issue and expiry dates.
 */
export function TrainingSection({ control, errors, disabled }: TrainingSectionProps) {
  return (
    <FormSection title="Training">
      <Controller
        control={control}
        name="trainings"
        render={({ field }) => {
          const trainings = field.value
          const update = (index: number, patch: Partial<TrainingFormValues>) =>
            field.onChange(trainings.map((t, i) => (i === index ? { ...t, ...patch } : t)))
          const remove = (index: number) => field.onChange(trainings.filter((_, i) => i !== index))
          const indexOf = (code: TrainingCode) => trainings.findIndex((t) => t.course === code)
          const others = trainings
            .map((training, index) => ({ training, index }))
            .filter(({ training }) => !isStandardCourse(training.course))

          return (
            <div className="space-y-3">
              {TRAININGS.map((course) => {
                const index = indexOf(course.code)
                const id = `emp-training-${course.code}`
                return (
                  <div key={course.code} className="rounded-lg border border-input px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id={id}
                        checked={index >= 0}
                        onCheckedChange={(checked) =>
                          checked === true
                            ? field.onChange([...trainings, { course: course.code, ...EMPTY_TRAINING }])
                            : remove(index)
                        }
                        disabled={disabled}
                      />
                      <Label htmlFor={id} className="font-normal">
                        {course.label}
                      </Label>
                    </div>
                    {index >= 0 && (
                      <TrainingCardInputs
                        idPrefix={id}
                        name={course.label}
                        values={trainings[index]}
                        errors={errors.trainings?.[index]}
                        onChange={(patch) => update(index, patch)}
                        disabled={disabled}
                      />
                    )}
                  </div>
                )
              })}

              <p className="pt-1 text-xs font-medium text-muted-foreground">Other training courses</p>
              {others.map(({ training, index }) => {
                const id = `emp-training-other-${index}`
                const courseError = errors.trainings?.[index]?.course?.message
                return (
                  <div key={index} className="rounded-lg border border-input px-3 py-2.5">
                    <div className="flex items-end gap-2">
                      <Field label="Course name" htmlFor={id} error={courseError} className="flex-1">
                        <Input
                          id={id}
                          placeholder="e.g. Confined Space Safety"
                          maxLength={TEXT_LIMITS.course}
                          value={training.course}
                          disabled={disabled}
                          aria-invalid={Boolean(courseError)}
                          onChange={(event) => update(index, { course: event.target.value })}
                        />
                      </Field>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove ${training.course || "this course"}`}
                        onClick={() => remove(index)}
                        disabled={disabled}
                        className={courseError ? "mb-6" : undefined}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                    <TrainingCardInputs
                      idPrefix={id}
                      name={training.course || "this course"}
                      values={training}
                      errors={errors.trainings?.[index]}
                      onChange={(patch) => update(index, patch)}
                      disabled={disabled}
                    />
                  </div>
                )
              })}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => field.onChange([...trainings, { course: "", ...EMPTY_TRAINING }])}
                disabled={disabled}
              >
                <Plus />
                Add another course
              </Button>
            </div>
          )
        }}
      />
    </FormSection>
  )
}

type TrainingErrors = NonNullable<FieldErrors<EmployeeFormValues>["trainings"]>[number]

function TrainingCardInputs({
  idPrefix,
  name,
  values,
  errors,
  onChange,
  disabled,
}: {
  idPrefix: string
  name: string
  values: TrainingFormValues
  errors?: TrainingErrors
  onChange: (patch: Partial<TrainingFormValues>) => void
  disabled: boolean
}) {
  const inputs = [
    { key: "card_no", label: "Card no.", type: "text" },
    { key: "issue_date", label: "Issue date", type: "date" },
    { key: "expiry_date", label: "Expiry date", type: "date" },
  ] as const
  return (
    <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
      {inputs.map((input) => {
        const id = `${idPrefix}-${input.key}`
        const error = errors?.[input.key]?.message
        return (
          <Field key={input.key} label={input.label} htmlFor={id} error={error}>
            <Input
              id={id}
              type={input.type}
              maxLength={input.key === "card_no" ? TEXT_LIMITS.card_no : undefined}
              value={values[input.key]}
              disabled={disabled}
              aria-label={`${name} ${input.label.toLowerCase()}`}
              aria-invalid={Boolean(error)}
              onChange={(event) => onChange({ [input.key]: event.target.value })}
            />
          </Field>
        )
      })}
    </div>
  )
}
