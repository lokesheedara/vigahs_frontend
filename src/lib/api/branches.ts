// lib/api/branches.ts
import { apiClient } from './client';
import { API_ENDPOINTS } from './endpoints';
import type { Branch } from '@/src/types/branch';

/**
 * GET /branches — list branches.
 * Root admins receive every branch; a branch admin receives only their own.
 */
export async function listBranches(): Promise<Branch[]> {
  return apiClient.get<Branch[]>(API_ENDPOINTS.BRANCHES.LIST);
}
