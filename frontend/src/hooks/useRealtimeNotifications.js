import { useEffect, useMemo, useRef, useState } from "react";
import { io } from "socket.io-client";
import API from "../services/api";

const resolveSocketUrl = () => {
  const base = API.defaults.baseURL || "http://localhost:5003/api";
  return base.replace(/\/api\/?$/, "");
};

const normalizeNotifications = (list = []) =>
  [...list].sort(
    (a, b) => new Date(b.createdAt || Date.now()) - new Date(a.createdAt || Date.now())
  );

export default function useRealtimeNotifications({ enabled = true } = {}) {
  const [notifications, setNotifications] = useState([]);
  const [latest, setLatest] = useState(null);
  const socketRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;

    const token = localStorage.getItem("token");
    if (!token) return undefined;

    let cancelled = false;

    const fetchNotifications = async () => {
      setLoading(true);
      try {
        const res = await API.get("/notifications");
        if (cancelled) return;
        const data = Array.isArray(res.data) ? res.data : [];
        setNotifications(normalizeNotifications(data));
        setLoaded(true);
      } catch (error) {
        console.error("Failed to load notifications", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchNotifications();

    const socket = io(resolveSocketUrl(), {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    socket.on("notification:new", (payload) => {
      const incoming = Array.isArray(payload) ? payload : [payload];
      setNotifications((prev) => {
        const map = new Map(prev.map((item) => [item.id, item]));
        incoming.forEach((item) => {
          if (item?.id) {
            map.set(item.id, item);
          }
        });
        return normalizeNotifications(Array.from(map.values()));
      });
      if (incoming.length > 0) {
        setLatest(incoming[incoming.length - 1]);
      }
    });

    socket.on("notification:updated", (payload) => {
      if (!payload?.id) return;
      setNotifications((prev) =>
        prev.map((item) => (item.id === payload.id ? { ...item, ...payload } : item))
      );
    });

    socket.on("notification:all-read", () => {
      setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    });

    socketRef.current = socket;

    return () => {
      cancelled = true;
      socket.disconnect();
    };
  }, [enabled]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const markAsRead = async (id) => {
    await API.put(`/notifications/${id}/mark-read`);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = async () => {
    await API.put("/notifications/mark-read");
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const dismissLatest = () => setLatest(null);

  return {
    notifications,
    unreadCount,
    latestNotification: latest,
    dismissLatest,
    markAsRead,
    markAllAsRead,
    loading: loading && !loaded,
  };
}

