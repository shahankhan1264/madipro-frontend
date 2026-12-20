import { useCallback, useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { getChatUnreadApi } from "../../services/api";

// "Messages" link in the navbar with a small red number when there are unread chats
export default function MessagesLink({ className, onClick }) {
  const [count, setCount] = useState(0);

  const refresh = useCallback(() => {
    getChatUnreadApi()
      .then((r) => setCount(r.data.unreadCount || 0))
      .catch(() => {});
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(() => {
      if (!document.hidden) refresh();
    }, 30000);
    // the Messages page tells us right away after you read or send something
    window.addEventListener("messages:changed", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("messages:changed", refresh);
    };
  }, [refresh]);

  return (
    <NavLink to="/messages" className={className} onClick={onClick}>
      Messages
      {count > 0 && (
        <span className="ml-1.5 rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </NavLink>
  );
}
