import { z } from "zod"

import { isMoneyInput } from "@/src/lib/decimal"
import type { Employee, EmployeeProfile, TrainingRecord } from "@/src/types/domain"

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
  course: 120,
  card_no: 64,
} as const

function optionalText(limit: number) {
  return z.string().trim().max(limit, `Use at most ${limit} characters`)
}

/** Optional `YYYY-MM-DD` (what `<input type="date">` yields). */
const optionalDate = z
  .string()
  .trim()
  .refine((value) => value === "" || ISO_DATE.test(value), "Enter a valid date")

/** Optional amount with up to 2 decimal places. */
const optionalMoney = z
  .string()
  .trim()
  .refine((value) => value === "" || isMoneyInput(value), "Enter an amount with up to 2 decimal places")

/** One training course in the form; blank inputs are empty strings. */
const trainingSchema = z.object({
  course: optionalText(TEXT_LIMITS.course).min(1, "Enter the course name"),
  card_no: optionalText(TEXT_LIMITS.card_no),
  issue_date: optionalDate,
  expiry_date: optionalDate,
})

export type TrainingFormValues = z.infer<typeof trainingSchema>

const optionalEmail = optionalText(TEXT_LIMITS.email).refine(
  (value) => value === "" || z.email().safeParse(value).success,
  "Enter a valid email",
)

export const employeeFormSchema = z.object({
  full_name: optionalText(TEXT_LIMITS.full_name).min(1, "Full name is required"),
  email: optionalEmail,
  branch_id: z.string().min(1, "Select a branch"),
  is_active: z.boolean(),
  nationality: optionalText(TEXT_LIMITS.nationality),
  handphone: optionalText(TEXT_LIMITS.handphone),
  application_date: optionalDate,
  date_of_birth: optionalDate,
  fin_no: optionalText(TEXT_LIMITS.fin_no),
  work_permit_no: optionalText(TEXT_LIMITS.work_permit_no),
  work_permit_issue_date: optionalDate,
  work_permit_expiry: optionalDate,
  passport_no: optionalText(TEXT_LIMITS.passport_no),
  passport_issue_date: optionalDate,
  passport_expiry: optionalDate,
  cg_pass_date: optionalDate,
  security_bond_expiry: optionalDate,
  ssic_issue_date: optionalDate,
  ssic_g_no: optionalText(TEXT_LIMITS.ssic_g_no),
  ssic_expiry: optionalDate,
  ssic_h_no: optionalText(TEXT_LIMITS.ssic_h_no),
  ssic_h_expiry: optionalDate,
  hourly_rate: optionalMoney,
  daily_rate: optionalMoney,
  trainings: z.array(trainingSchema),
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
    is_active: true,
    nationality: "",
    handphone: "",
    application_date: "",
    date_of_birth: "",
    fin_no: "",
    work_permit_no: "",
    work_permit_issue_date: "",
    work_permit_expiry: "",
    passport_no: "",
    passport_issue_date: "",
    passport_expiry: "",
    cg_pass_date: "",
    security_bond_expiry: "",
    ssic_issue_date: "",
    ssic_g_no: "",
    ssic_expiry: "",
    ssic_h_no: "",
    ssic_h_expiry: "",
    hourly_rate: "",
    daily_rate: "",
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
    is_active: employee.is_active,
    nationality: text(employee.nationality),
    handphone: text(employee.handphone),
    application_date: text(employee.application_date),
    date_of_birth: text(employee.date_of_birth),
    fin_no: text(employee.fin_no),
    work_permit_no: text(employee.work_permit_no),
    work_permit_issue_date: text(employee.work_permit_issue_date),
    work_permit_expiry: text(employee.work_permit_expiry),
    passport_no: text(employee.passport_no),
    passport_issue_date: text(employee.passport_issue_date),
    passport_expiry: text(employee.passport_expiry),
    cg_pass_date: text(employee.cg_pass_date),
    security_bond_expiry: text(employee.security_bond_expiry),
    ssic_issue_date: text(employee.ssic_issue_date),
    ssic_g_no: text(employee.ssic_g_no),
    ssic_expiry: text(employee.ssic_expiry),
    ssic_h_no: text(employee.ssic_h_no),
    ssic_h_expiry: text(employee.ssic_h_expiry),
    hourly_rate: text(employee.hourly_rate),
    daily_rate: text(employee.daily_rate),
    trainings: employee.trainings.map((training) => ({
      course: training.course,
      card_no: text(training.card_no),
      issue_date: text(training.issue_date),
      expiry_date: text(training.expiry_date),
    })),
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
    application_date: orNull(values.application_date),
    date_of_birth: orNull(values.date_of_birth),
    fin_no: orNull(values.fin_no),
    work_permit_no: orNull(values.work_permit_no),
    work_permit_issue_date: orNull(values.work_permit_issue_date),
    work_permit_expiry: orNull(values.work_permit_expiry),
    passport_no: orNull(values.passport_no),
    passport_issue_date: orNull(values.passport_issue_date),
    passport_expiry: orNull(values.passport_expiry),
    cg_pass_date: orNull(values.cg_pass_date),
    security_bond_expiry: orNull(values.security_bond_expiry),
    ssic_issue_date: orNull(values.ssic_issue_date),
    ssic_g_no: orNull(values.ssic_g_no),
    ssic_expiry: orNull(values.ssic_expiry),
    ssic_h_no: orNull(values.ssic_h_no),
    ssic_h_expiry: orNull(values.ssic_h_expiry),
    hourly_rate: orNull(values.hourly_rate),
    daily_rate: orNull(values.daily_rate),
    trainings: values.trainings.map(
      (training): TrainingRecord => ({
        course: training.course.trim(),
        card_no: orNull(training.card_no),
        issue_date: orNull(training.issue_date),
        expiry_date: orNull(training.expiry_date),
      }),
    ),
  }
}
