import axios from "axios";

const buildBaseUrl = () => {
  const configuredUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
  const withoutTrailingSlash = configuredUrl.replace(/\/$/, "");
  return withoutTrailingSlash.endsWith("/api")
    ? withoutTrailingSlash
    : `${withoutTrailingSlash}/api`;
};

const apiClient = axios.create({
  baseURL: buildBaseUrl(),
});

let isRefreshing = false;
let pendingQueue = [];

const flushQueue = (error, token = null) => {
  pendingQueue.forEach((pending) => {
    if (error) pending.reject(error);
    else pending.resolve(token);
  });
  pendingQueue = [];
};

const getActiveStorage = () => {
  return localStorage.getItem("token") ? localStorage : sessionStorage;
};

apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry && typeof window !== "undefined") {
      const currentPath = window.location.pathname;
      const isAuthPage =
        currentPath.includes("/auth/login") ||
        currentPath.includes("/auth/register") ||
        currentPath.includes("/auth/forgot-password") ||
        currentPath.includes("/auth/reset-password");

      if (isAuthPage) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken =
        localStorage.getItem("refreshToken") ||
        sessionStorage.getItem("refreshToken");

      if (!refreshToken) {
        isRefreshing = false;
        sessionStorage.clear();
        localStorage.clear();
        window.location.href = "/auth/login";
        return Promise.reject(error);
      }

      try {
        // Call base axios directly to bypass this interceptor during token refresh.
        const refreshResponse = await axios.post(
          `${apiClient.defaults.baseURL}/auth/refresh`,
          { refreshToken },
        );

        if (refreshResponse.data.success) {
          const { token: newToken, refreshToken: newRefreshToken } = refreshResponse.data;
          const activeStorage = getActiveStorage();

          activeStorage.setItem("token", newToken);
          activeStorage.setItem("refreshToken", newRefreshToken);
          originalRequest.headers.Authorization = `Bearer ${newToken}`;

          flushQueue(null, newToken);
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        flushQueue(refreshError, null);
        sessionStorage.clear();
        localStorage.clear();
        window.location.href = "/auth/login";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    if (error.response) {
      console.warn(
        `[API Error ${error.response.status}] ${error.config?.method?.toUpperCase()} ${error.config?.url}:`,
        error.response.data,
      );
    }

    return Promise.reject(error);
  },
);

export default apiClient;
