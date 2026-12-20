// lib/api/errors.ts
import { AxiosError } from "axios";
import type { APIError } from "@/src/types/auth";

const FALLBACK_MESSAGE = "Something went wrong. Please try again.";
const CHECK_DETAILS = "Please check the details and try again.";

/** Messages for statuses whose server text is not meant for people. */
const STATUS_MESSAGES: Record<number, string> = {
  400: CHECK_DETAILS,
  401: "Your session has expired. Please sign in again.",
  403: "You do not have permission to do that.",
  404: "The requested item could not be found.",
  409: "That conflicts with an existing record.",
  413: "That file is too large to upload.",
  415: "That file type is not supported.",
  422: CHECK_DETAILS,
  429: "Too many attempts. Please wait a moment and try again.",
};

type ValidationIssue = { msg?: string; loc?: (string | number)[]; type?: string };

/** Field names whose form label differs from the API name. */
const FIELD_LABELS: Record<string, string> = {
  registration_number: "Vehicle number",
  vehicle_type_id: "Vehicle type",
  vehicle_type_name: "Vehicle type",
  inventory_type_id: "Inventory type",
  branch_id: "Branch",
  invoice_no: "Invoice number",
  emi_per_month: "Monthly installment",
  iu_label_no: "IU label no.",
  fin_no: "FIN no.",
  card_no: "Card no.",
};

const LOCATION_PARTS = new Set(["body", "query", "path", "header", "cookie"]);

/** `due_date` -> `Due date`; the last named part of a validation location. */
function fieldLabel(loc: (string | number)[] | undefined): string | null {
  const name = [...(loc ?? [])]
    .reverse()
    .find((part): part is string => typeof part === "string" && !LOCATION_PARTS.has(part));
  if (!name) return null;
  if (FIELD_LABELS[name]) return FIELD_LABELS[name];
  const words = name.replace(/_id$/, "").replace(/_/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/**
 * Rewrite one FastAPI/pydantic validation issue as a sentence a person can
 * act on. Messages our own validators raise ("Value error, …") are already
 * written for people, so they only lose the prefix; known pydantic phrasings
 * are translated; anything else falls back to a generic hint so raw schema
 * jargon never reaches the screen.
 */
export function describeValidationIssue(issue: ValidationIssue): string {
  const raw = (issue.msg ?? "").trim();
  const label = fieldLabel(issue.loc);
  const subject = label ?? "This field";

  const custom = raw.match(/^(?:Value error|Assertion failed),\s*([\s\S]+)$/);
  if (custom) return custom[1].trim();

  const rules: [RegExp, (m: RegExpMatchArray) => string][] = [
    [/^Field required$/, () => `${subject} is required`],
    [/^String should have at least 1 character/, () => `${subject} can't be empty`],
    [/^String should have at least (\d+) characters/, (m) => `${subject} must be at least ${m[1]} characters`],
    [/^String should have at most (\d+) characters?/, (m) => `${subject} must be ${m[1]} characters or fewer`],
    [/^Input should be greater than or equal to 0$/, () => `${subject} can't be negative`],
    [/^Input should be greater than or equal to (\S+)$/, (m) => `${subject} must be ${m[1]} or more`],
    [/^Input should be greater than (\S+)$/, (m) => `${subject} must be more than ${m[1]}`],
    [/^Input should be less than or equal to (\S+)$/, (m) => `${subject} must be ${m[1]} or less`],
    [/^Input should be less than (\S+)$/, (m) => `${subject} must be less than ${m[1]}`],
    [/^Decimal input should have no more than (\d+) decimal places?/, (m) => `${subject} can have at most ${m[1]} decimal places`],
    [/^Decimal input should have no more than \d+ digits/, () => `${subject} is too large`],
    [/valid (?:date|datetime)/i, () => `${subject} must be a valid date`],
    [/valid integer/i, () => `${subject} must be a whole number`],
    [/valid (?:number|decimal)/i, () => `${subject} must be a number`],
    [/valid email/i, () => `${subject} must be a valid email address`],
    [/^Input should be '/, () => `Choose a valid ${subject.toLowerCase()}`],
    [/^List should have at most (\d+) items?/, (m) => `${subject} can have at most ${m[1]} entries`],
  ];
  for (const [pattern, render] of rules) {
    const match = raw.match(pattern);
    if (match) return render(match);
  }

  return label ? `${label} is not valid. ${CHECK_DETAILS}` : CHECK_DETAILS;
}

/**
 * Turn any thrown value from an axios call into a user-friendly message.
 *
 * Handles FastAPI's two `detail` shapes (a plain string, or an array of
 * validation errors), timeouts, and network failures. Use this everywhere a
 * mutation or query error is surfaced to the user (e.g. in a toast).
 *
 * Never returns axios' own text ("Request failed with status code 401") or a
 * JavaScript error message: those mean nothing to the people using the app.
 */
export function getApiErrorMessage(
  error: unknown,
  fallback: string = FALLBACK_MESSAGE,
): string {
  if (!(error instanceof AxiosError)) return fallback;

  if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
    return "The request timed out. Please try again.";
  }
  // No response = network/server unreachable
  if (error.code === "ERR_NETWORK" || !error.response) {
    return "Unable to reach the server. Please check your connection.";
  }

  const status = error.response.status;
  // Server faults and expired sessions carry text meant for developers
  // ("Internal Server Error", "Could not validate credentials").
  if (status >= 500) return "The server ran into a problem. Please try again shortly.";
  if (status === 401) return STATUS_MESSAGES[401];

  const detail = (error.response.data as APIError | undefined)?.detail;
  if (typeof detail === "string" && detail.trim().length > 0) {
    return detail.trim();
  }
  if (Array.isArray(detail) && detail.length > 0) {
    return describeValidationIssue(detail[0]);
  }

  return STATUS_MESSAGES[status] ?? fallback;
}

/**
 * HTTP status of a failed request, or `undefined` for network/timeout errors
 * and non-axios throwables. Use it to route an error to the right place — e.g.
 * showing a 409 conflict inline on the offending field instead of in a toast.
 */
export function getApiErrorStatus(error: unknown): number | undefined {
  return error instanceof AxiosError ? error.response?.status : undefined;
}

/** Whether the request failed with 409 Conflict (a duplicate record). */
export function isConflictError(error: unknown): boolean {
  return getApiErrorStatus(error) === 409;
}
