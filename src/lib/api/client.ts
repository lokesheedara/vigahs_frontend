// lib/api/client.ts
import axios, { AxiosRequestConfig, AxiosInstance } from 'axios';

import { API_BASE_URL } from './base-url';

/**
 * API Client Configuration
 * - Base URL: API_BASE_URL (same-origin /api/v1 by default, see base-url.ts)
 * - Timeout: 30 seconds (30000ms)
 * - Default headers: Content-Type: application/json
 *
 * Validates: Requirements 5.1, 5.3, 5.5, 5.6
 */

export interface APIClientConfig {
  baseURL: string;
  timeout: number;
  headers: Record<string, string>;
  withCredentials: boolean;
}

const API_CONFIG: APIClientConfig = {
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
  // Send/receive the HttpOnly auth cookies (access_token, refresh_token) on
  // every request. The backend authenticates browser SPAs via cookies, so this
  // must be enabled for the API (CORS is configured to allow credentials).
  withCredentials: true,
};

/**
 * Axios instance configured with base settings
 */
export const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  headers: API_CONFIG.headers,
  withCredentials: API_CONFIG.withCredentials,
});

/**
 * API Client interface with typed generic methods
 */
export interface APIClient {
  get<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
  post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  delete<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
}

/**
 * Typed API client wrapper providing generic request methods
 * that extract and return the response data directly
 */
export const apiClient: APIClient = {
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await axiosInstance.get<T>(url, config);
    return response.data;
  },

  async post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response = await axiosInstance.post<T>(url, data, config);
    return response.data;
  },

  async put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response = await axiosInstance.put<T>(url, data, config);
    return response.data;
  },

  async patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response = await axiosInstance.patch<T>(url, data, config);
    return response.data;
  },

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await axiosInstance.delete<T>(url, config);
    return response.data;
  },
};

export default apiClient;
