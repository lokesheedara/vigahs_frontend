// lib/api/errors.ts
import { AxiosError } from 'axios';
import type { APIError } from '@/src/types/auth';

/** Fallback message when nothing better can be extracted */
const GENERIC_ERROR = 'Something went wrong. Please try again.';
const NETWORK_ERROR = 'Unable to connect. Please check your connection and try again.';
const TIMEOUT_ERROR = 'The request timed out. Please try again.';

/**
 * Turn a FastAPI `{ detail }` payload into a single human-readable string.
 *
 * `detail` is either a string (custom HTTPException) or an array of field
 * errors (built-in 422 validation), e.g. `[{ loc, msg, type }]`.
 */
function messageFromDetail(detail: APIError['detail'] | undefined): string | null {
  if (!detail) return null;

  if (typeof detail === 'string') {
    return detail;
  }

  if (Array.isArray(detail) && detail.length > 0) {
    // Join the individual field messages so nothing is silently dropped.
    const messages = detail
      .map((item) => (item && typeof item.msg === 'string' ? item.msg : null))
      .filter((msg): msg is string => Boolean(msg));
    if (messages.length > 0) {
      return messages.join('; ');
    }
  }

  return null;
}

/**
 * Extract a user-facing error message from any thrown value.
 *
 * Handles Axios errors (network/timeout/HTTP with a FastAPI `detail`) as well
 * as plain `Error` instances. Never throws.
 */
export function getApiErrorMessage(error: unknown, fallback: string = GENERIC_ERROR): string {
  if (error instanceof AxiosError) {
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      return TIMEOUT_ERROR;
    }
    if (error.code === 'ERR_NETWORK' || !error.response) {
      return NETWORK_ERROR;
    }
    const fromDetail = messageFromDetail((error.response?.data as APIError | undefined)?.detail);
    if (fromDetail) return fromDetail;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

/** Convenience: read the HTTP status from an unknown error, if any. */
export function getErrorStatus(error: unknown): number | undefined {
  return error instanceof AxiosError ? error.response?.status : undefined;
}
