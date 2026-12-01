import axios, { type AxiosInstance } from "axios";
import { API_URL } from "@/config/env";
import { API_ENDPOINTS } from "./api-endpoints";

const createClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: API_URL,
    headers: { "Content-Type": "application/json" },
  });

  client.interceptors.request.use((config) => {
    // Calls that set their own Authorization (e.g. user-account calls) are left alone
    if (config.headers.Authorization) return config;
    const businessToken = localStorage.getItem("businessToken");
    const adminToken = localStorage.getItem("token");
    // Use the sign-in that belongs to the area being used, so being signed in to
    // both the admin and the business portal in one browser does not mix them up.
    // Public pages keep the old behaviour (business token first).
    const path = window.location.pathname;
    const token = path.startsWith("/admin")
      ? adminToken || businessToken
      : path.startsWith("/business-dashboard")
        ? businessToken || adminToken
        : businessToken || adminToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  return client;
};

const apiClient = createClient();

/** Authorization header for the public user account (add business, pay, apply to jobs). */
export const userAuthHeader = (): Record<string, string> => {
  const token = localStorage.getItem("userToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const api = Object.assign(
  {
    get: <T = unknown>(url: string, config?: Parameters<typeof apiClient.get>[1]) =>
      apiClient.get<T>(url, config),
    post: <T = unknown>(
      url: string,
      data?: unknown,
      config?: Parameters<typeof apiClient.post>[2]
    ) => apiClient.post<T>(url, data, config),
    put: <T = unknown>(url: string, data?: unknown, config?: Parameters<typeof apiClient.put>[2]) =>
      apiClient.put<T>(url, data, config),
    patch: <T = unknown>(
      url: string,
      data?: unknown,
      config?: Parameters<typeof apiClient.patch>[2]
    ) => apiClient.patch<T>(url, data, config),
    delete: <T = unknown>(url: string, config?: Parameters<typeof apiClient.delete>[1]) =>
      apiClient.delete<T>(url, config),
  },
  { defaults: apiClient.defaults }
);

export { API_ENDPOINTS };
export default api;
