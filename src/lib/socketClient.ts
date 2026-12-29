import { io } from "socket.io-client";
import { refreshAccessToken } from "./apiClient";

let socketInstance = null;
let isRefreshingSocketToken = false;

export function getSocket() {
  if (typeof window === "undefined") return null;

  if (socketInstance && (socketInstance.connected || socketInstance.connecting)) {
    return socketInstance;
  }

  const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  const socketUrl = apiBase.replace(/\/api\/?$/, "").replace(/\/$/, "");
  const token =
    window.localStorage.getItem("token") ||
    window.sessionStorage.getItem("token");

  if (!socketInstance) {
    socketInstance = io(socketUrl, {
      auth: { token },
      withCredentials: true,
      transports: ["polling", "websocket"],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
      autoConnect: false,
    });

    socketInstance.on("connect_error", (error) => {
      const msg = String(error?.message || "").toLowerCase();
      if ((msg.includes("token") || msg.includes("authorized")) && !isRefreshingSocketToken) {
        isRefreshingSocketToken = true;
        refreshAccessToken()
          .then((newToken) => {
            if (socketInstance && newToken) {
              socketInstance.auth = { token: newToken };
              if (!socketInstance.connected) {
                socketInstance.connect();
              }
            }
          })
          .catch(() => {})
          .finally(() => {
            isRefreshingSocketToken = false;
          });
      } else if (process.env.NODE_ENV !== "production") {
        console.warn("[Socket] Connection deferred:", error.message);
      }
    });

    window.addEventListener("authTokenRefreshed", (e: Event) => {
      const nextToken = (e as CustomEvent<{ token?: string }>)?.detail?.token;
      if (socketInstance && nextToken) {
        socketInstance.auth = { token: nextToken };
        if (!socketInstance.connected && !socketInstance.connecting) {
          socketInstance.connect();
        }
      }
    });
  }

  // Keep the handshake token in sync with the latest access token.
  socketInstance.auth = { token };

  if (!socketInstance.connected) {
    socketInstance.connect();
  }

  return socketInstance;
}

export function disconnectSocket() {
  if (socketInstance) {
    try {
      socketInstance.disconnect();
    } catch (_) {}
    socketInstance = null;
  }
}
