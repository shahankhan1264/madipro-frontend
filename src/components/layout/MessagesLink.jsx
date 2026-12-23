import { NavLink } from "react-router-dom";
import { useLiveCounts } from "../../utils/liveCounts";

// "Messages" link in the navbar with a small red number when there are unread chats.
// The number comes from the shared checker in utils/liveCounts.js (every 15s, one request for bell + messages).
export default function MessagesLink({ className, onClick }) {
  const { messages: count } = useLiveCounts();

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
