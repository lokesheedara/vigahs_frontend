// lib/api/errors.ts
import { AxiosError } from "axios";
import type { APIError } from "@/src/types/auth";

const FALLBACK_MESSAGE = "Something went wrong. Please try again.";

/**
 * Turn any thrown value from an axios call into a user-friendly message.
 *
 * Handles FastAPI's two `detail` shapes (a plain string, or an array of
 * validation errors), timeouts, and network failures. Use this everywhere a
 * mutation or query error is surfaced to the user (e.g. in a toast).
 */
export function getApiErrorMessage(
  error: unknown,
  fallback: string = FALLBACK_MESSAGE,
): string {
  if (error instanceof AxiosError) {
    // Timeout
    if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
      return "The request timed out. Please try again.";
    }
    // No response = network/server unreachable
    if (error.code === "ERR_NETWORK" || !error.response) {
      return "Unable to reach the server. Please check your connection.";
    }

    const status = error.response.status;
    const detail = (error.response.data as APIError | undefined)?.detail;

    if (typeof detail === "string" && detail.trim().length > 0) {
      return detail;
    }
    if (Array.isArray(detail) && detail.length > 0) {
      // Surface the first field error, prefixed with its location when useful.
      const first = detail[0];
      const field = first.loc?.filter((p) => p !== "body").join(".");
      return field ? `${field}: ${first.msg}` : first.msg;
    }

    if (status === 401) return "Your session has expired. Please sign in again.";
    if (status === 403) return "You do not have permission to do that.";
    if (status === 404) return "The requested item could not be found.";
    if (status === 409) return "That conflicts with an existing record.";
    if (status >= 500) return "The server ran into a problem. Please try again shortly.";
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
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
