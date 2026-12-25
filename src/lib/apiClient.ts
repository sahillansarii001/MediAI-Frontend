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
  withCredentials: true,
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
      const reqUrl = originalRequest.url || "";
      const isAuthPage =
        currentPath === "/login" ||
        currentPath === "/register" ||
        currentPath.includes("/auth/login") ||
        currentPath.includes("/auth/register") ||
        currentPath.includes("/auth/forgot-password") ||
        currentPath.includes("/auth/reset-password") ||
        reqUrl.includes("/auth/login") ||
        reqUrl.includes("/auth/register") ||
        reqUrl.includes("/auth/verify-otp") ||
        reqUrl.includes("/auth/refresh");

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

      try {
        // Refresh token is stored in an httpOnly cookie and sent automatically.
        const refreshResponse = await axios.post(
          `${apiClient.defaults.baseURL}/auth/refresh`,
          {},
          { withCredentials: true },
        );

        if (refreshResponse.data.success) {
          const { token: newToken } = refreshResponse.data;
          const activeStorage = localStorage.getItem("token") ? localStorage : sessionStorage;

          activeStorage.setItem("token", newToken);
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
