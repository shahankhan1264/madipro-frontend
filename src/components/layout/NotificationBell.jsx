import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLiveCounts, refreshLiveCounts } from "../../utils/liveCounts";
import {
  getNotificationsApi,
  markNotificationReadApi,
  markAllNotificationsReadApi,
  deleteNotificationApi,
} from "../../services/api";

const ICONS = {
  prescription_approved: "✅",
  prescription_rejected: "❌",
  prescription_new: "📋",
  message: "📩",
  review: "⭐",
  order: "🛍️",
  low_stock: "⚠️",
  info: "🔔",
};

const timeAgo = (date) => {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} day${d > 1 ? "s" : ""} ago`;
  return new Date(date).toLocaleDateString();
};

export default function NotificationBell() {
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const [open, setOpen] = useState(false);
  const live = useLiveCounts(); // the shared checker (every 15s) tells us the unread number
  const [count, setCount] = useState(live.notifications);
  const [items, setItems] = useState(null);

  // a new number from the server replaces our own; local changes (read / delete) update it at once
  useEffect(() => {
    setCount(live.notifications);
  }, [live.notifications]);

  // close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      setItems(null);
      getNotificationsApi()
        .then((r) => {
          setItems(r.data.notifications);
          setCount(r.data.unreadCount);
        })
        .catch(() => setItems([]));
    }
  };

  const openItem = (n) => {
    if (!n.isRead) {
      setItems((list) => list.map((x) => (x._id === n._id ? { ...x, isRead: true } : x)));
      setCount((c) => Math.max(0, c - 1));
      markNotificationReadApi(n._id)
        .then(() => refreshLiveCounts(true))
        .catch(() => {});
    }
    setOpen(false);
    if (n.link) navigate(n.link);
  };

  const readAll = () => {
    setItems((list) => list.map((x) => ({ ...x, isRead: true })));
    setCount(0);
    markAllNotificationsReadApi()
      .then(() => refreshLiveCounts(true))
      .catch(() => {});
  };

  const remove = (e, n) => {
    e.stopPropagation();
    setItems((list) => list.filter((x) => x._id !== n._id));
    if (!n.isRead) setCount((c) => Math.max(0, c - 1));
    deleteNotificationApi(n._id)
      .then(() => refreshLiveCounts(true))
      .catch(() => {});
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-label={count ? `Notifications, ${count} unread` : "Notifications"}
        aria-expanded={open}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-600 transition hover:bg-primary-soft hover:text-primary"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0" />
        </svg>
        {count > 0 && (
          <span className="absolute right-0.5 top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-3 top-16 z-50 overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-2xl ring-1 ring-black/5 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96">
          <div className="flex items-center justify-between border-b border-sky-100 px-4 py-3">
            <h2 className="font-semibold text-gray-800">Notifications</h2>
            {items && items.some((n) => !n.isRead) && (
              <button onClick={readAll} className="text-xs font-semibold text-primary hover:underline">
                Mark all as read
              </button>
            )}
          </div>

          <div className="max-h-[70vh] overflow-y-auto no-scrollbar sm:max-h-96">
            {!items ? (
              <div className="space-y-3 p-4">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-12 animate-pulse rounded-lg bg-primary-soft" />
                ))}
              </div>
            ) : !items.length ? (
              <div className="px-4 py-10 text-center">
                <p className="text-4xl">🔔</p>
                <p className="mt-2 text-sm font-medium text-gray-700">You are all caught up</p>
                <p className="text-xs text-gray-400">New updates will show up here.</p>
              </div>
            ) : (
              <ul className="divide-y divide-sky-50">
                {items.map((n) => (
                  <li key={n._id}>
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => openItem(n)}
                      onKeyDown={(e) => e.key === "Enter" && openItem(n)}
                      className={`flex cursor-pointer items-start gap-3 px-4 py-3 text-left hover:bg-primary-soft ${
                        n.isRead ? "" : "bg-sky-50/60"
                      }`}
                    >
                      <span className="mt-0.5 text-xl">{ICONS[n.type] || ICONS.info}</span>
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm ${n.isRead ? "text-gray-700" : "font-semibold text-gray-900"}`}>{n.title}</p>
                        {n.message && <p className="line-clamp-2 break-words text-xs text-gray-500">{n.message}</p>}
                        <p className="mt-0.5 text-[11px] text-gray-400">{timeAgo(n.createdAt)}</p>
                      </div>
                      {!n.isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
                      <button
                        type="button"
                        onClick={(e) => remove(e, n)}
                        aria-label="Delete notification"
                        className="shrink-0 rounded-full p-1 text-gray-300 hover:bg-white hover:text-red-500"
                      >
                        ✕
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}