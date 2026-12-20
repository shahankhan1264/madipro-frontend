import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getMessagesApi, setMessageReadApi, deleteMessageApi, replyMessageApi } from "../services/api";
import ConfirmDialog from "../components/common/ConfirmDialog";
import Loader from "../components/common/Loader";
import DashboardNav, { adminLinks } from "../components/dashboard/DashboardNav";

export default function ManageMessages() {
  const [status, setStatus] = useState(""); // "" = all, "unread"
  const [items, setItems] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const [replyFor, setReplyFor] = useState(null); // id of the message whose reply box is open
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);

  const load = useCallback(() => {
    getMessagesApi({ status })
      .then((r) => setItems(r.data.messages))
      .catch(() => setItems([]));
  }, [status]);

  useEffect(() => {
    setItems(null);
    load();
  }, [load]);

  const mark = async (m, isRead) => {
    try {
      await setMessageReadApi(m._id, isRead);
      setItems((list) => list.map((x) => (x._id === m._id ? { ...x, isRead } : x)));
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  // opening a message marks it as read
  const toggle = (m) => {
    setOpenId(openId === m._id ? null : m._id);
    if (!m.isRead) mark(m, true);
  };

  const sendReply = async (m) => {
    if (replyText.trim().length < 2) return toast.error("Please write your reply");
    setSending(true);
    try {
      const res = await replyMessageApi(m._id, replyText);
      setItems((list) => list.map((x) => (x._id === m._id ? res.data.message : x)));
      setReplyFor(null);
      setReplyText("");
      if (res.data.emailed) toast.success(`Reply emailed to ${m.email}`);
      else toast.warn("Reply saved, but email is not configured on the server, so nothing was sent.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not send the reply");
    } finally {
      setSending(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await deleteMessageApi(toDelete._id);
      toast.success("Message deleted");
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete");
    } finally {
      setBusy(false);
    }
  };

  const tab = (active) =>
    `whitespace-nowrap rounded-full border px-3 py-1.5 text-sm ${
      active ? "border-primary bg-primary text-white" : "border-sky-200 text-gray-600 hover:bg-primary-soft"
    }`;

  return (
    <div className="page">
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Messages</h1>
      <DashboardNav items={adminLinks} />

      <div className="mb-4 flex gap-2">
        <button className={tab(status === "")} onClick={() => setStatus("")}>All</button>
        <button className={tab(status === "unread")} onClick={() => setStatus("unread")}>Unread</button>
      </div>

      {!items ? (
        <Loader />
      ) : !items.length ? (
        <p className="py-8 text-center text-gray-500">No messages here.</p>
      ) : (
        <div className="space-y-3">
          {items.map((m) => {
            const isOpen = openId === m._id;
            return (
              <div key={m._id} className={`card overflow-hidden ${!m.isRead ? "border-primary/40" : ""}`}>
                <button onClick={() => toggle(m)} className="flex w-full items-start gap-3 p-4 text-left hover:bg-primary-soft">
                  <span
                    className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${m.isRead ? "bg-gray-200" : "bg-primary"}`}
                    aria-label={m.isRead ? "Read" : "Unread"}
                  />
                  <div className="min-w-0 flex-1">
                    <p className={`truncate ${m.isRead ? "text-gray-700" : "font-semibold text-gray-900"}`}>
                      {m.name} <span className="font-normal text-gray-400">· {m.subject || "No topic"}</span>
                    </p>
                    <p className="truncate text-sm text-gray-500">{m.message}</p>
                  </div>
                  {m.replies?.length > 0 && (
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                      Replied
                    </span>
                  )}
                  <span className="shrink-0 text-xs text-gray-400">{new Date(m.createdAt).toLocaleDateString()}</span>
                </button>

                {isOpen && (
                  <div className="border-t border-sky-100 bg-white p-4">
                    <p className="break-all text-sm text-gray-500">
                      {m.email}
                      {m.phone ? ` · ${m.phone}` : ""} · {new Date(m.createdAt).toLocaleString()}
                    </p>
                    <p className="mt-3 whitespace-pre-wrap break-words text-gray-800">{m.message}</p>

                    {m.replies?.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {m.replies.map((r, i) => (
                          <div key={i} className="rounded-lg border-l-4 border-primary bg-primary-soft p-3">
                            <p className="text-xs text-gray-500">
                              {r.byName || "Admin"} replied · {new Date(r.sentAt).toLocaleString()}
                            </p>
                            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-800">{r.message}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {replyFor === m._id && (
                      <div className="mt-4">
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                          Your reply to {m.name} <span className="font-normal text-gray-400">({m.email})</span>
                        </label>
                        <textarea
                          className="input"
                          rows={5}
                          maxLength={3000}
                          autoFocus
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write your answer. It will be emailed to the customer."
                        />
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => sendReply(m)}
                            disabled={sending}
                            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
                          >
                            {sending ? "Sending..." : "Send reply"}
                          </button>
                          <button
                            onClick={() => !sending && setReplyFor(null)}
                            className="rounded-md border border-sky-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-primary-soft"
                          >
                            Cancel
                          </button>
                          <span className="ml-auto text-xs text-gray-400">{replyText.length}/3000</span>
                        </div>
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap gap-2">
                      {replyFor !== m._id && (
                        <button
                          onClick={() => {
                            setReplyFor(m._id);
                            setReplyText("");
                          }}
                          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark"
                        >
                          {m.replies?.length ? "Reply again" : "Reply"}
                        </button>
                      )}
                      <button
                        onClick={() => mark(m, !m.isRead)}
                        className="rounded-md border border-sky-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-primary-soft"
                      >
                        Mark as {m.isRead ? "unread" : "read"}
                      </button>
                      <button
                        onClick={() => setToDelete(m)}
                        className="rounded-md border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {toDelete && (
        <ConfirmDialog
          isOpen
          title="Delete this message?"
          icon="🗑️"
          message={`The message from ${toDelete.name} will be permanently deleted.`}
          confirmText="Delete"
          loading={busy}
          onConfirm={remove}
          onCancel={() => !busy && setToDelete(null)}
        />
      )}
    </div>
  );
}