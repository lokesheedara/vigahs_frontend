import { z } from "zod"

import {
  TRAININGS,
  type Employee,
  type EmployeeProfile,
  type TrainingCode,
} from "@/src/types/domain"

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/** Max length of each free-text field (mirrors the backend columns). */
export const TEXT_LIMITS = {
  full_name: 120,
  email: 255,
  nationality: 60,
  handphone: 32,
  fin_no: 32,
  work_permit_no: 32,
  passport_no: 32,
  ssic_g_no: 64,
  ssic_h_no: 64,
} as const

const TRAINING_CODES = TRAININGS.map((training) => training.code) as [
  TrainingCode,
  ...TrainingCode[],
]

function optionalText(limit: number) {
  return z.string().trim().max(limit, `Use at most ${limit} characters`)
}

/** Optional `YYYY-MM-DD` (what `<input type="date">` yields). */
const optionalDate = z
  .string()
  .trim()
  .refine((value) => value === "" || ISO_DATE.test(value), "Enter a valid date")

const optionalEmail = optionalText(TEXT_LIMITS.email).refine(
  (value) => value === "" || z.email().safeParse(value).success,
  "Enter a valid email",
)

export const employeeFormSchema = z.object({
  full_name: optionalText(TEXT_LIMITS.full_name).min(1, "Full name is required"),
  email: optionalEmail,
  branch_id: z.string().min(1, "Select a branch"),
  joining_date: optionalDate,
  is_active: z.boolean(),
  nationality: optionalText(TEXT_LIMITS.nationality),
  handphone: optionalText(TEXT_LIMITS.handphone),
  arrival_date: optionalDate,
  date_of_birth: optionalDate,
  fin_no: optionalText(TEXT_LIMITS.fin_no),
  work_permit_no: optionalText(TEXT_LIMITS.work_permit_no),
  work_permit_expiry: optionalDate,
  passport_no: optionalText(TEXT_LIMITS.passport_no),
  passport_expiry: optionalDate,
  cg_pass_date: optionalDate,
  security_bond_expiry: optionalDate,
  ssic_assessment_date: optionalDate,
  ssic_g_no: optionalText(TEXT_LIMITS.ssic_g_no),
  ssic_expiry: optionalDate,
  ssic_h_no: optionalText(TEXT_LIMITS.ssic_h_no),
  ssic_h_expiry: optionalDate,
  trainings: z.array(z.enum(TRAINING_CODES)),
})

export type EmployeeFormValues = z.infer<typeof employeeFormSchema>

/** Every field that is a plain text/date input, i.e. all but the special controls. */
export type EmployeeInputName = Exclude<
  keyof EmployeeFormValues,
  "full_name" | "branch_id" | "is_active" | "trainings"
>

export function emptyEmployeeFormValues(branchId = ""): EmployeeFormValues {
  return {
    full_name: "",
    email: "",
    branch_id: branchId,
    joining_date: "",
    is_active: true,
    nationality: "",
    handphone: "",
    arrival_date: "",
    date_of_birth: "",
    fin_no: "",
    work_permit_no: "",
    work_permit_expiry: "",
    passport_no: "",
    passport_expiry: "",
    cg_pass_date: "",
    security_bond_expiry: "",
    ssic_assessment_date: "",
    ssic_g_no: "",
    ssic_expiry: "",
    ssic_h_no: "",
    ssic_h_expiry: "",
    trainings: [],
  }
}

function text(value: string | null): string {
  return value ?? ""
}

/** Seed the form from a stored employee (nulls become empty inputs). */
export function employeeToFormValues(employee: Employee): EmployeeFormValues {
  return {
    full_name: employee.full_name,
    email: text(employee.email),
    branch_id: employee.branch_id,
    joining_date: text(employee.joining_date),
    is_active: employee.is_active,
    nationality: text(employee.nationality),
    handphone: text(employee.handphone),
    arrival_date: text(employee.arrival_date),
    date_of_birth: text(employee.date_of_birth),
    fin_no: text(employee.fin_no),
    work_permit_no: text(employee.work_permit_no),
    work_permit_expiry: text(employee.work_permit_expiry),
    passport_no: text(employee.passport_no),
    passport_expiry: text(employee.passport_expiry),
    cg_pass_date: text(employee.cg_pass_date),
    security_bond_expiry: text(employee.security_bond_expiry),
    ssic_assessment_date: text(employee.ssic_assessment_date),
    ssic_g_no: text(employee.ssic_g_no),
    ssic_expiry: text(employee.ssic_expiry),
    ssic_h_no: text(employee.ssic_h_no),
    ssic_h_expiry: text(employee.ssic_h_expiry),
    trainings: [...employee.trainings],
  }
}

function orNull(value: string): string | null {
  const trimmed = value.trim()
  return trimmed === "" ? null : trimmed
}

/**
 * The crew-register part of a create/update body. Blank inputs become `null`
 * (clearing the field on update); nationality is stored upper-cased so people
 * group together however it was typed.
 */
export function toProfilePayload(values: EmployeeFormValues): EmployeeProfile {
  return {
    email: orNull(values.email),
    nationality: orNull(values.nationality)?.toUpperCase() ?? null,
    handphone: orNull(values.handphone),
    arrival_date: orNull(values.arrival_date),
    date_of_birth: orNull(values.date_of_birth),
    fin_no: orNull(values.fin_no),
    work_permit_no: orNull(values.work_permit_no),
    work_permit_expiry: orNull(values.work_permit_expiry),
    passport_no: orNull(values.passport_no),
    passport_expiry: orNull(values.passport_expiry),
    cg_pass_date: orNull(values.cg_pass_date),
    security_bond_expiry: orNull(values.security_bond_expiry),
    ssic_assessment_date: orNull(values.ssic_assessment_date),
    ssic_g_no: orNull(values.ssic_g_no),
    ssic_expiry: orNull(values.ssic_expiry),
    ssic_h_no: orNull(values.ssic_h_no),
    ssic_h_expiry: orNull(values.ssic_h_expiry),
    trainings: values.trainings,
  }
}
