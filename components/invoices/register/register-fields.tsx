"use client"

import { Input } from "@/components/ui/input"
import { Field } from "@/components/shared/field"
import { formatMoney } from "@/src/lib/format"
import {
  MAX_INVOICE_NO_LENGTH,
  MAX_VESSEL_NAME_LENGTH,
  settlementPreview,
  type FormErrors,
  type RegisterFieldValues,
} from "@/src/lib/invoice-register/form"

interface RegisterFieldsProps {
  values: RegisterFieldValues
  errors: FormErrors<RegisterFieldValues>
  onChange: (field: keyof RegisterFieldValues, value: string) => void
  disabled?: boolean
  /** Prefix for element ids, so two instances never collide. */
  idPrefix: string
  /** Currency of the branch the invoice is in, for the settlement preview. */
  currency?: string | null
}

/**
 * Invoice no, vessel, amount and credit note with a live "after settlement"
 * figure. Shared by the register entry dialog and the upload dialog.
 */
export function RegisterFields({
  values,
  errors,
  onChange,
  disabled,
  idPrefix,
  currency,
}: RegisterFieldsProps) {
  const preview = settlementPreview(values.amount, values.credit_note)
  const id = (field: keyof RegisterFieldValues) => `${idPrefix}-${field}`
  const describedBy = (field: keyof RegisterFieldValues) =>
    errors[field] ? `${id(field)}-error` : undefined

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Invoice no." htmlFor={id("invoice_no")} error={errors.invoice_no} required>
          <Input
            id={id("invoice_no")}
            placeholder="e.g. VT-2026-0142"
            maxLength={MAX_INVOICE_NO_LENGTH}
            autoComplete="off"
            value={values.invoice_no}
            disabled={disabled}
            aria-invalid={Boolean(errors.invoice_no)}
            aria-describedby={describedBy("invoice_no")}
            onChange={(event) => onChange("invoice_no", event.target.value)}
          />
        </Field>
        <Field label="Vessel name" htmlFor={id("vessel_name")} error={errors.vessel_name} required>
          <Input
            id={id("vessel_name")}
            placeholder="e.g. MV Ocean Pride"
            maxLength={MAX_VESSEL_NAME_LENGTH}
            value={values.vessel_name}
            disabled={disabled}
            aria-invalid={Boolean(errors.vessel_name)}
            aria-describedby={describedBy("vessel_name")}
            onChange={(event) => onChange("vessel_name", event.target.value)}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Invoice amount" htmlFor={id("amount")} error={errors.amount} required>
          <Input
            id={id("amount")}
            inputMode="decimal"
            placeholder="0.00"
            className="text-right tabular-nums"
            value={values.amount}
            disabled={disabled}
            aria-invalid={Boolean(errors.amount)}
            aria-describedby={describedBy("amount")}
            onChange={(event) => onChange("amount", event.target.value)}
          />
        </Field>
        <Field
          label="Credit note"
          htmlFor={id("credit_note")}
          error={errors.credit_note}
          hint="Leave blank for none."
        >
          <Input
            id={id("credit_note")}
            inputMode="decimal"
            placeholder="0.00"
            className="text-right tabular-nums"
            value={values.credit_note}
            disabled={disabled}
            aria-invalid={Boolean(errors.credit_note)}
            aria-describedby={describedBy("credit_note")}
            onChange={(event) => onChange("credit_note", event.target.value)}
          />
        </Field>
      </div>

      <div className="flex items-baseline justify-between gap-3 rounded-lg bg-hull-raised px-4 py-3">
        <span className="text-[0.8125rem] font-medium text-muted-foreground">
          After settlement
        </span>
        <output
          htmlFor={`${id("amount")} ${id("credit_note")}`}
          aria-live="polite"
          className="font-heading text-lg font-medium tabular-nums text-foreground"
        >
          {preview === null ? "—" : formatMoney(preview, currency)}
        </output>
      </div>
    </div>
  )
}
