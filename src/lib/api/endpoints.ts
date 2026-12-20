/**
 * API Endpoint Constants
 *
 * Centralized definition of all API endpoints (paths are relative to the
 * axios `baseURL`, which already includes `/api/v1`). Builders are used for
 * parameterized paths so call sites never hand-assemble URLs.
 */

export const API_ENDPOINTS = {
  AUTH: {
    /** POST - Authenticate user with email and password */
    LOGIN: "/auth/login",
    /** POST - Refresh access token using refresh token */
    REFRESH: "/auth/refresh",
    /** GET - Get current user profile */
    ME: "/auth/me",
    /** POST - Invalidate session and logout */
    LOGOUT: "/auth/logout",
  },
  BRANCHES: {
    /** GET (list) / POST (create) */
    ROOT: "/branches",
    /** GET / PATCH a single branch */
    byId: (branchId: string) => `/branches/${branchId}`,
    /** PUT - change a branch's currency (root, or that branch's admin) */
    currency: (branchId: string) => `/branches/${branchId}/currency`,
  },
  ADMINS: {
    /** GET (list) / POST (create) */
    ROOT: "/admins",
    /** GET / PATCH a single admin */
    byId: (adminId: string) => `/admins/${adminId}`,
    /** POST - reset an admin's password */
    resetPassword: (adminId: string) => `/admins/${adminId}/reset-password`,
  },
  EMPLOYEES: {
    /**
     * GET (list) / POST (create). No trailing slash: Next.js strips it anyway,
     * and the backend serves the collection at `/employees`.
     */
    ROOT: "/employees",
    /** GET (detail) / PATCH (partial update) */
    detail: (employeeId: string) => `/employees/${employeeId}`,
    /** POST (apply) / GET (list) leave applications for an employee */
    leaves: (employeeId: string) => `/employees/${employeeId}/leaves`,
    /** GET - leave balance for an employee */
    leaveBalance: (employeeId: string) => `/employees/${employeeId}/leave-balance`,
    /** PUT - update yearly leave allocation */
    leaveAllocation: (employeeId: string, year: number) =>
      `/employees/${employeeId}/leave-allocation/${year}`,
    /** POST (record) / GET (list) attendance for an employee */
    attendance: (employeeId: string) => `/employees/${employeeId}/attendance`,
  },
  INVOICES: {
    /**
     * Collection route for list (GET) and upload (POST). No trailing slash:
     * Next.js strips it anyway, and the backend serves it at `/invoices`.
     */
    ROOT: '/invoices',
    /** GET metadata / DELETE a single invoice by id */
    DETAIL: (id: string) => `/invoices/${id}`,
    /** GET raw file bytes for a single invoice by id */
    DOWNLOAD: (id: string) => `/invoices/${id}/download`,
  },
  INVOICE_ENTRIES: {
    /** GET (one year of the register, `?year=` required) / POST (add a line) */
    ROOT: '/invoice-entries',
    /** GET per-month totals for a year. Declared before `{entry_id}` server-side. */
    MONTHLY: '/invoice-entries/monthly',
    /** GET / PATCH / DELETE a single register line */
    DETAIL: (id: string) => `/invoice-entries/${id}`,
    /** PUT (link an uploaded document) / DELETE (unlink it) */
    DOCUMENT: (id: string) => `/invoice-entries/${id}/document`,
  },
  VEHICLE_TYPES: {
    /**
     * GET (list, any authenticated user) / POST (create, ROOT_ADMIN only).
     * There are no update or delete endpoints for vehicle types.
     */
    ROOT: '/vehicle-types',
  },
  VEHICLES: {
    /** GET (paginated list) / POST (register) */
    ROOT: '/vehicles',
    /** GET / PATCH / DELETE a single vehicle by id */
    DETAIL: (id: string) => `/vehicles/${id}`,
  },
  INVENTORY_TYPES: {
    /**
     * GET (list, any authenticated user) / POST (create, ROOT_ADMIN only).
     * There are no update or delete endpoints for inventory types.
     */
    ROOT: '/inventory-types',
  },
  INVENTORIES: {
    /** GET (paginated list) / POST (register an item) */
    ROOT: '/inventories',
    /** GET / PATCH / DELETE a single inventory item by id */
    DETAIL: (id: string) => `/inventories/${id}`,
  },
  /**
   * Files attached to a record. `owner` is the collection path of the record
   * (see `AttachmentOwner`): GET (list) / POST (multipart upload).
   */
  ATTACHMENTS: {
    list: (owner: string, ownerId: string) => `/${owner}/${ownerId}/attachments`,
    /** GET (the file, `?download=true` for a download) / DELETE */
    file: (owner: string, ownerId: string, attachmentId: string) =>
      `/${owner}/${ownerId}/attachments/${attachmentId}`,
  },
  PETTY_CASH: {
    /** GET (paginated list) / POST (record a CREDIT or DEBIT) */
    ROOT: '/petty-cash',
    /**
     * GET per-branch totals. Declared before the `{entry_id}` route on the
     * server, so "balance" is never mistaken for an id.
     */
    BALANCE: '/petty-cash/balance',
    /** GET / PATCH / DELETE a single entry by id */
    DETAIL: (id: string) => `/petty-cash/${id}`,
    /** PUT (multipart, attach/replace) / GET (the file) / DELETE an entry's receipt */
    RECEIPT: (id: string) => `/petty-cash/${id}/receipt`,
  },
} as const;
