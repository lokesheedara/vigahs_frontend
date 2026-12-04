import { describe, expect, it } from 'vitest';

import {
  backendOrigin,
  backendRedirectTarget,
  forwardRequestHeaders,
  forwardResponseHeaders,
  upstreamUrl,
} from './backend-proxy';

const ORIGIN = 'http://api:8000';

describe('backendOrigin', () => {
  it('uses API_INTERNAL_URL without a trailing slash', () => {
    expect(backendOrigin({ API_INTERNAL_URL: 'http://api:8000/' })).toBe(ORIGIN);
  });

  it('falls back to localhost:8000', () => {
    expect(backendOrigin({})).toBe('http://localhost:8000');
  });
});

describe('upstreamUrl', () => {
  it('keeps the path and query', () => {
    expect(upstreamUrl('http://136.80.212.50:3000/api/v1/vehicles?page=2', ORIGIN)).toBe(
      'http://api:8000/api/v1/vehicles?page=2',
    );
  });
});

describe('forwardRequestHeaders', () => {
  it('drops host-specific headers and records the original host', () => {
    const headers = forwardRequestHeaders(
      new Headers({ host: 'site:3000', authorization: 'Bearer t', cookie: 'a=1', 'content-length': '5' }),
      'http://site:3000/api/v1/auth/me',
    );
    expect(headers.get('host')).toBeNull();
    expect(headers.get('content-length')).toBeNull();
    expect(headers.get('authorization')).toBe('Bearer t');
    expect(headers.get('cookie')).toBe('a=1');
    expect(headers.get('x-forwarded-host')).toBe('site:3000');
    expect(headers.get('x-forwarded-proto')).toBe('http');
  });
});

describe('forwardResponseHeaders', () => {
  it('keeps every Set-Cookie and strips encoding headers', () => {
    const upstream = new Headers({ 'content-type': 'application/json', 'content-encoding': 'gzip' });
    upstream.append('set-cookie', 'access_token=a; HttpOnly');
    upstream.append('set-cookie', 'refresh_token=r; HttpOnly');

    const headers = forwardResponseHeaders(upstream, ORIGIN);
    expect(headers.get('content-encoding')).toBeNull();
    expect(headers.get('content-type')).toBe('application/json');
    expect(headers.getSetCookie()).toEqual(['access_token=a; HttpOnly', 'refresh_token=r; HttpOnly']);
  });

  it('points redirects to the internal backend back at this site', () => {
    const headers = forwardResponseHeaders(new Headers({ location: 'http://api:8000/api/v1/invoices/' }), ORIGIN);
    expect(headers.get('location')).toBe('/api/v1/invoices/');
  });
});

describe('backendRedirectTarget', () => {
  const HTTPS_ORIGIN = 'https://vigahs-backend-abc-as.a.run.app';

  it('re-aims an http Location from the backend at the https origin', () => {
    expect(
      backendRedirectTarget(
        'http://vigahs-backend-abc-as.a.run.app/api/v1/employees/?active_only=true',
        `${HTTPS_ORIGIN}/api/v1/employees?active_only=true`,
        HTTPS_ORIGIN,
      ),
    ).toBe(`${HTTPS_ORIGIN}/api/v1/employees/?active_only=true`);
  });

  it('resolves a relative Location against the current request', () => {
    expect(backendRedirectTarget('/api/v1/invoices/', `${ORIGIN}/api/v1/invoices`, ORIGIN)).toBe(
      `${ORIGIN}/api/v1/invoices/`,
    );
  });

  it('does not follow redirects to another host', () => {
    expect(backendRedirectTarget('https://evil.example/steal', `${ORIGIN}/api/v1/x`, ORIGIN)).toBeNull();
  });
});
