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

/** Redirect statuses the proxy follows itself (see `proxyToBackend`). */
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

/** Upper bound on backend redirects followed for one request. */
const MAX_REDIRECTS = 3;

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
 * Where a backend redirect should be re-sent, or null to relay it as-is.
 *
 * Only redirects that stay on the backend host are followed, and they are
 * re-aimed at the configured origin. The backend builds its Location from the
 * scheme it sees, which behind a load balancer (e.g. Cloud Run) is `http`, so
 * the raw Location would be a different origin than the `https` one we call.
 */
export function backendRedirectTarget(location: string, currentUrl: string, origin: string): string | null {
  let target: URL;
  try {
    target = new URL(location, currentUrl);
  } catch {
    return null;
  }
  if (target.hostname !== new URL(origin).hostname) return null;
  return `${origin}${target.pathname}${target.search}`;
}

/**
 * Forward one request to the backend and relay its response.
 *
 * Backend redirects are followed here, server-side, with the same headers.
 * fetch's own redirect handling can't be used: it drops the Authorization and
 * Cookie headers when the Location's origin differs (http vs https behind
 * Cloud Run), so the retried request reaches the backend unauthenticated
 * ("Could not validate credentials"). Relaying redirects to the browser isn't
 * an option either: Next.js strips trailing slashes, so a FastAPI 307 from
 * `/x` to `/x/` would loop. The body is buffered (uploads are capped at a few
 * MB by the backend) so it can be re-sent on a 307/308.
 */
export async function proxyToBackend(request: Request): Promise<Response> {
  const origin = backendOrigin();
  const headers = forwardRequestHeaders(request.headers, request.url);
  let method = request.method;
  let body = BODYLESS_METHODS.has(method) ? undefined : await request.arrayBuffer();
  let url = upstreamUrl(request.url, origin);

  let upstream: Response;
  try {
    for (let redirects = 0; ; redirects++) {
      upstream = await fetch(url, { method, headers, body, redirect: 'manual', cache: 'no-store' });

      const location = upstream.headers.get('location');
      if (!REDIRECT_STATUSES.has(upstream.status) || !location || redirects >= MAX_REDIRECTS) break;
      const next = backendRedirectTarget(location, url, origin);
      if (!next) break;

      // Free the redirect response's connection before the next hop.
      await upstream.body?.cancel();
      // 303 (and 301/302 after a POST) switch to a body-less GET, as browsers do.
      if (upstream.status === 303 || ((upstream.status === 301 || upstream.status === 302) && method === 'POST')) {
        method = 'GET';
        body = undefined;
      }
      url = next;
    }
  } catch {
    return Response.json({ detail: 'The server could not reach the backend. Please try again shortly.' }, { status: 502 });
  }

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: forwardResponseHeaders(upstream.headers, origin),
  });
}
