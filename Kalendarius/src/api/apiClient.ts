import axios, { type AxiosInstance } from "axios";
import { useAuthStore } from "../stores/auth";
let apiClient: AxiosInstance | null = null;
/**
 * Initializes the singleton axios client.
 * If already initialized, returns the same instance.
 */
export function getApiClient() {
  if (!apiClient) {
    apiClient = axios.create({
      baseURL: import.meta.env.VITE_API_URL,
      timeout: Number(import.meta.env.VITE_API_TIMEOUT) || 5000,
      withCredentials: true,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    });
    // Add interceptors
    apiClient.interceptors.request.use(
      (config) => {
        // Example: attach auth token if set
        const authToken = useAuthStore().token;
        if (authToken) {
          config.headers["Authorization"] = `Bearer ${authToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );
    apiClient.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          console.warn("Unauthorized → maybe redirect to login?");
          // Optionally trigger logout or token refresh here
        }
        return Promise.reject(error);
      }
    );
  }
  return apiClient;
}
/**
 * Sets a bearer token for all future requests.
 */
export function setAuthToken(token: string) {
  useAuthStore().setToken(token);
}

export async function validateAuthToken(): Promise<boolean> {
  if (!useAuthStore().token) return false;

  const response = await getApiClient().get("/login", {
    validateStatus: (status: number) => status === 200 || status === 401,
  });
  const valid = response.status === 200 && response.data.status === "success";
  if (!valid) clearAuth();
  return valid;
}
/**
 * Sets basic auth (username/password) for all requests.
 */
export function setBasicAuth(user: string, password: string) {
  const client = getApiClient();
  client.defaults.auth = { username: user, password: password };
}
/**
 * Clears all authentication headers/config.
 */
export function clearAuth() {
  useAuthStore().clearToken();
  const client = getApiClient();
  delete client.defaults.auth;

  delete client.defaults.headers.common["Authorization"];
}