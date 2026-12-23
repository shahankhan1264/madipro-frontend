import { useSyncExternalStore } from "react";
import { getLiveCountsApi } from "../services/api";

// One shared checker for the two red numbers in the navbar (notification bell + Messages).
//  - ONE request answers both numbers (the bell and the Messages link used to ask separately)
//  - every 15 seconds, only while the tab is visible; when the user comes back to the tab it checks at once
//  - if the server fails or is slow, it waits longer (30s, then 60s) and goes back to 15s when it recovers
//  - starts when the first component needs it and stops when the last one goes away
const BASE_MS = 15000;
const MAX_MS = 60000;

let state = { notifications: 0, messages: 0 };
const listeners = new Set();
let timer = null;
let delay = BASE_MS;
let inFlight = false;
let freshAgain = false; // a "fresh" request arrived while another one was running

const emit = () => listeners.forEach((fn) => fn());

const setState = (next) => {
  if (next.notifications === state.notifications && next.messages === state.messages) return;
  state = next;
  emit();
};

const schedule = () => {
  clearTimeout(timer);
  if (!listeners.size) return;
  timer = setTimeout(() => refresh(), delay);
};

// fresh = skip the server's short cache (used right after the user read or sent something)
export const refreshLiveCounts = async (fresh = false) => {
  if (!listeners.size) return;
  if (inFlight) {
    if (fresh) freshAgain = true;
    return;
  }
  if (document.hidden && !fresh) return schedule();

  inFlight = true;
  try {
    const r = await getLiveCountsApi(fresh);
    setState({ notifications: r.data.notifications || 0, messages: r.data.messages || 0 });
    delay = BASE_MS;
  } catch {
    delay = Math.min(delay * 2, MAX_MS);
  }
  inFlight = false;

  if (freshAgain) {
    freshAgain = false;
    return refreshLiveCounts(true);
  }
  schedule();
};
const refresh = () => refreshLiveCounts(false);

const onVisible = () => {
  if (!document.hidden) refreshLiveCounts(true);
};
const onChanged = () => refreshLiveCounts(true);

const subscribe = (fn) => {
  listeners.add(fn);
  if (listeners.size === 1) {
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("messages:changed", onChanged);
    delay = BASE_MS;
    refreshLiveCounts(true);
  }
  return () => {
    listeners.delete(fn);
    if (!listeners.size) {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("messages:changed", onChanged);
    }
  };
};

// React hook: const { notifications, messages } = useLiveCounts();
export const useLiveCounts = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => state
  );
