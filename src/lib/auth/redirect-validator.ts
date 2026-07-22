/**
 * Redirect URL Validator
 *
 * Validates redirect query parameters to prevent open redirect attacks.
 * Only accepts valid internal paths starting with "/" and without protocols.
 *
 * **Validates: Requirements 7.5**
 */

/** Default redirect destination for invalid URLs */
const DEFAULT_REDIRECT = '/dashboard';

/** Protocol patterns that indicate external/malicious URLs */
const DANGEROUS_PROTOCOLS = [
  'http:',
  'https:',
  'javascript:',
  'data:',
  'ftp:',
  'file:',
  'vbscript:',
  'mailto:',
];

/**
 * Check if a value contains any dangerous protocol prefix
 * Case-insensitive matching to prevent bypasses
 */
function hasDangerousProtocol(value: string): boolean {
  const lowerValue = value.toLowerCase().trim();
  return DANGEROUS_PROTOCOLS.some((protocol) =>
    lowerValue.startsWith(protocol)
  );
}

/**
 * Check if a value is a protocol-relative URL (starts with //)
 */
function isProtocolRelativeUrl(value: string): boolean {
  return value.startsWith('//');
}

/**
 * Validates a redirect URL parameter for security.
 *
 * Accepts:
 * - Valid internal paths starting with "/" (e.g., "/dashboard", "/settings/profile")
 *
 * Rejects (returns '/dashboard'):
 * - null, undefined, or empty values
 * - URLs starting with protocols (http://, https://, javascript:, data:, etc.)
 * - Protocol-relative URLs (starting with //)
 * - Encoded malicious patterns that decode to any of the above
 *
 * @param redirect - The redirect parameter value to validate
 * @returns The validated path if valid, or '/dashboard' if invalid
 *
 * **Validates: Requirements 7.5**
 */
export function validateRedirectUrl(
  redirect: string | null | undefined
): string {
  // Return default for null/undefined/empty values
  if (redirect === null || redirect === undefined || redirect === '') {
    return DEFAULT_REDIRECT;
  }

  // Trim whitespace
  const trimmed = redirect.trim();
  if (trimmed === '') {
    return DEFAULT_REDIRECT;
  }

  // Check original value for protocol-relative URL
  if (isProtocolRelativeUrl(trimmed)) {
    return DEFAULT_REDIRECT;
  }

  // Check original value for dangerous protocols
  if (hasDangerousProtocol(trimmed)) {
    return DEFAULT_REDIRECT;
  }

  // URL decode the value and re-check for malicious patterns
  // Use try-catch to handle malformed URI sequences
  let decoded: string;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    // Malformed URI - reject
    return DEFAULT_REDIRECT;
  }

  // Re-check decoded value for protocol-relative URL
  if (isProtocolRelativeUrl(decoded)) {
    return DEFAULT_REDIRECT;
  }

  // Re-check decoded value for dangerous protocols
  if (hasDangerousProtocol(decoded)) {
    return DEFAULT_REDIRECT;
  }

  // Handle double-encoding attacks by decoding again
  try {
    const doubleDecoded = decodeURIComponent(decoded);
    if (isProtocolRelativeUrl(doubleDecoded)) {
      return DEFAULT_REDIRECT;
    }
    if (hasDangerousProtocol(doubleDecoded)) {
      return DEFAULT_REDIRECT;
    }
  } catch {
    // Not double-encoded, which is fine
  }

  // Valid path must start with "/" (internal path)
  if (!trimmed.startsWith('/')) {
    return DEFAULT_REDIRECT;
  }

  // Additional check: the path after "/" shouldn't start with another "/" 
  // (which would be a protocol-relative URL like "//evil.com")
  // This is already covered by isProtocolRelativeUrl but adding explicit check
  if (trimmed.length > 1 && trimmed[1] === '/') {
    return DEFAULT_REDIRECT;
  }

  // The redirect is a valid internal path
  return trimmed;
}
