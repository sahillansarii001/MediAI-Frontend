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
let refreshPromise = null;

const getStoredToken = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token") || sessionStorage.getItem("token");
};

const persistRefreshedToken = (newToken) => {
  if (typeof window === "undefined" || !newToken) return;
  const hasLocal = localStorage.getItem("token") !== null;
  const hasSession = sessionStorage.getItem("token") !== null;

  if (hasLocal) localStorage.setItem("token", newToken);
  if (hasSession || !hasLocal) sessionStorage.setItem("token", newToken);

  window.dispatchEvent(
    new CustomEvent("authTokenRefreshed", { detail: { token: newToken } }),
  );
};

export const refreshAccessToken = async (staleToken = null) => {
  if (typeof window === "undefined") {
    throw new Error("Cannot refresh token on server");
  }

  const currentBeforeLock = getStoredToken();
  if (staleToken && currentBeforeLock && currentBeforeLock !== staleToken) {
    return currentBeforeLock;
  }

  if (refreshPromise) {
    return refreshPromise;
  }

  const runRefresh = async () => {
    const currentInsideLock = getStoredToken();
    if (staleToken && currentInsideLock && currentInsideLock !== staleToken) {
      return currentInsideLock;
    }

    const refreshResponse = await axios.post(
      `${apiClient.defaults.baseURL}/auth/refresh`,
      {},
      { withCredentials: true },
    );

    if (!refreshResponse.data?.success || !refreshResponse.data?.token) {
      throw new Error("Refresh response missing access token");
    }

    const { token: newToken } = refreshResponse.data;
    persistRefreshedToken(newToken);
    return newToken;
  };

  refreshPromise = (async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.locks?.request) {
        return await navigator.locks.request("mediai_auth_refresh", runRefresh);
      }
      return await runRefresh();
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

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
      const token = getStoredToken();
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

      const authHeader =
        originalRequest.headers?.Authorization ||
        originalRequest.headers?.authorization ||
        "";
      const sentToken =
        typeof authHeader === "string"
          ? authHeader.replace(/^Bearer\s+/i, "").trim()
          : "";
      const latestToken = getStoredToken();

      if (sentToken && latestToken && latestToken !== sentToken) {
        originalRequest._retry = true;
        originalRequest.headers.Authorization = `Bearer ${latestToken}`;
        return apiClient(originalRequest);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest._retry = true;
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const newToken = await refreshAccessToken(sentToken || null);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        flushQueue(null, newToken);
        return apiClient(originalRequest);
      } catch (refreshError) {
        flushQueue(refreshError, null);
        const refreshStatus = refreshError?.response?.status;
        if (refreshStatus === 401 || refreshStatus === 403) {
          sessionStorage.clear();
          localStorage.clear();
          window.location.href = "/auth/login";
        }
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
