// lib/api/backend-proxy.ts
/**
 * Forwards browser API calls from this site's `/api/v1/*` to the FastAPI
 * backend. The backend address is read at request time from API_INTERNAL_URL
 * (e.g. `http://api:8000` inside docker compose), so one image works on any
 * host or IP without a rebuild.
 */

const DEFAULT_INTERNAL_URL = 'http://localhost:8000';

/** Hop-by-hop and host-specific headers that must not be forwarded upstream. */
const SKIPPED_REQUEST_HEADERS = new Set(['host', 'connection', 'content-length', 'transfer-encoding']);

/**
 * fetch() already decoded the body and may re-chunk it, so the upstream
 * encoding/length headers would no longer describe what we send back.
 */
const SKIPPED_RESPONSE_HEADERS = new Set(['content-encoding', 'content-length', 'transfer-encoding', 'connection']);

/** Methods whose requests carry no body. */
const BODYLESS_METHODS = new Set(['GET', 'HEAD']);

/** Backend origin, without a trailing slash. */
export function backendOrigin(env: Record<string, string | undefined> = process.env): string {
  return (env.API_INTERNAL_URL || DEFAULT_INTERNAL_URL).replace(/\/+$/, '');
}

/** The backend URL for an incoming `/api/v1/...` request URL. */
export function upstreamUrl(requestUrl: string, origin: string): string {
  const { pathname, search } = new URL(requestUrl);
  return `${origin}${pathname}${search}`;
}

/** Request headers to send upstream, with the client's address noted. */
export function forwardRequestHeaders(incoming: Headers, requestUrl: string): Headers {
  const headers = new Headers();
  incoming.forEach((value, key) => {
    if (!SKIPPED_REQUEST_HEADERS.has(key)) headers.set(key, value);
  });
  const { host, protocol } = new URL(requestUrl);
  headers.set('x-forwarded-host', host);
  headers.set('x-forwarded-proto', protocol.replace(':', ''));
  return headers;
}

/**
 * Response headers for the browser. Each Set-Cookie is kept separately, and
 * a redirect to the internal backend address is pointed back at this site.
 */
export function forwardResponseHeaders(upstream: Headers, origin: string): Headers {
  const headers = new Headers();
  upstream.forEach((value, key) => {
    if (!SKIPPED_RESPONSE_HEADERS.has(key) && key !== 'set-cookie') headers.set(key, value);
  });
  for (const cookie of upstream.getSetCookie()) headers.append('set-cookie', cookie);

  const location = headers.get('location');
  if (location?.startsWith(origin)) headers.set('location', location.slice(origin.length) || '/');
  return headers;
}

/**
 * Forward one request to the backend and relay its response.
 *
 * Redirects are followed here, server-side. FastAPI answers `/employees` with
 * a 307 to `/employees/`, and Next.js strips trailing slashes, so relaying the
 * redirect to the browser would loop forever. The body is buffered (uploads
 * are capped at a few MB by the backend) so it can be re-sent on a 307/308.
 */
export async function proxyToBackend(request: Request): Promise<Response> {
  const origin = backendOrigin();
  const hasBody = !BODYLESS_METHODS.has(request.method);

  let upstream: Response;
  try {
    upstream = await fetch(upstreamUrl(request.url, origin), {
      method: request.method,
      headers: forwardRequestHeaders(request.headers, request.url),
      body: hasBody ? await request.arrayBuffer() : undefined,
      redirect: 'follow',
      cache: 'no-store',
    });
  } catch {
    return Response.json({ detail: 'The server could not reach the backend. Please try again shortly.' }, { status: 502 });
  }

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: forwardResponseHeaders(upstream.headers, origin),
  });
}
