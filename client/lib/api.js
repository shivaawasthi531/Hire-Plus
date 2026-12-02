import axios from "axios";

export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: { Accept: "application/json" },
});

let refreshPromise = null;
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    const url = config?.url || "";
    const isAuthRequest = ["/auth/login", "/auth/register", "/auth/refresh", "/auth/logout"]
      .some((path) => url.includes(path));
    if (error.response?.status !== 401 || !config || config._retried || isAuthRequest) {
      return Promise.reject(error);
    }

    config._retried = true;
    try {
      if (!refreshPromise) {
        refreshPromise = api.post("/auth/refresh").finally(() => {
          refreshPromise = null;
        });
      }
      await refreshPromise;
      return api.request(config);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  },
);

export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  return error?.response?.data?.message || error?.message || fallback;
}

export default api;
