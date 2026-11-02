import { proxyToBackend } from "@/src/lib/api/backend-proxy"

// Every call is forwarded live to the backend; nothing here is cacheable.
export const dynamic = "force-dynamic"

export {
  proxyToBackend as GET,
  proxyToBackend as POST,
  proxyToBackend as PUT,
  proxyToBackend as PATCH,
  proxyToBackend as DELETE,
  proxyToBackend as HEAD,
  proxyToBackend as OPTIONS,
}
