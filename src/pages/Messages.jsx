import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  getConversationsApi,
  getConversationApi,
  sendChatMessageApi,
  startConversationApi,
  deleteChatMessageApi,
  deleteConversationApi,
  getProductById,
} from "../services/api";
import Button from "../components/common/Button";
import Loader from "../components/common/Loader";
import ConfirmDialog from "../components/common/ConfirmDialog";

const MAX = 1000;
const changed = () => window.dispatchEvent(new Event("messages:changed"));

const timeLabel = (d) => {
  const date = new Date(d);
  const today = new Date();
  return date.toDateString() === today.toDateString()
    ? date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString([], { day: "numeric", month: "short" });
};

const roleBadge = { admin: "Admin", seller: "Seller", buyer: "Buyer" };

// ---- the box where you type ----------------------------------------------------------
function Composer({ onSend, disabled, placeholder }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async () => {
    const value = text.trim();
    if (!value || sending) return;
    setSending(true);
    try {
      await onSend(value);
      setText("");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="border-t border-sky-100 p-3">
      <div className="flex items-end gap-2">
        <textarea
          rows={2}
          value={text}
          maxLength={MAX}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // Enter sends, Shift+Enter makes a new line
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          className="input resize-none"
        />
        <Button onClick={submit} disabled={disabled || sending || !text.trim()}>
          {sending ? "..." : "Send"}
        </Button>
      </div>
      <p className="mt-1 text-right text-[11px] text-gray-400">
        {text.length}/{MAX}
      </p>
    </div>
  );
}

export default function Messages() {
  const { user } = useSelector((s) => s.auth);
  const [params, setParams] = useSearchParams();

  const activeId = params.get("c");
  // a brand new chat is opened by a link such as /messages?product=ID or /messages?order=ID
  const draftProduct = params.get("product");
  const draftOrder = params.get("order");
  const draftSeller = params.get("seller");
  const draftTo = params.get("to");
  const draftName = params.get("name");
  const draftAdmin = params.get("admin") === "1";
  const isDraft = !activeId && !!(draftProduct || draftOrder || draftTo || draftAdmin);

  const [list, setList] = useState(null);
  const [thread, setThread] = useState(null); // { conversation, messages }
  const [loadingThread, setLoadingThread] = useState(false);
  const [draftLabel, setDraftLabel] = useState("");
  const [msgToDelete, setMsgToDelete] = useState(null); // message id waiting for confirmation
  const [confirmChat, setConfirmChat] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const bottomRef = useRef(null);
  const lastCount = useRef(0);

  const loadList = useCallback(() => {
    getConversationsApi()
      .then((r) => setList(r.data.conversations))
      .catch(() => setList((old) => old || []));
  }, []);

  // conversation list now, and again every 20 seconds while the tab is visible
  useEffect(() => {
    loadList();
    const t = setInterval(() => !document.hidden && loadList(), 20000);
    return () => clearInterval(t);
  }, [loadList]);

  // open conversation: load it, then poll every 8 seconds for new messages
  useEffect(() => {
    if (!activeId) {
      setThread(null);
      return undefined;
    }
    let stop = false;
    lastCount.current = 0;
    setLoadingThread(true);

    const load = (first) =>
      getConversationApi(activeId)
        .then((r) => {
          if (stop) return;
          setThread(r.data);
          if (first) changed();
        })
        .catch((err) => {
          if (stop || !first) return;
          toast.error(err.response?.data?.message || "Could not open this chat");
          setParams({}, { replace: true });
        })
        .finally(() => !stop && first && setLoadingThread(false));

    load(true);
    const t = setInterval(() => !document.hidden && load(false), 8000);
    return () => {
      stop = true;
      clearInterval(t);
    };
  }, [activeId, setParams]);

  // text under "New message about ..." for a draft
  useEffect(() => {
    if (!isDraft) return;
    if (draftProduct) {
      setDraftLabel("");
      getProductById(draftProduct)
        .then((r) => setDraftLabel(r.data.product?.name || "this product"))
        .catch(() => setDraftLabel("this product"));
    } else if (draftAdmin) {
      setDraftLabel("Madipro admin");
    } else if (draftOrder) {
      setDraftLabel(`Order #${draftOrder}`);
    } else {
      setDraftLabel(draftName || "");
    }
  }, [isDraft, draftProduct, draftOrder, draftAdmin, draftName]);

  // scroll to the newest message when one arrives
  const messageCount = thread?.messages.length || 0;
  useEffect(() => {
    if (messageCount !== lastCount.current) {
      lastCount.current = messageCount;
      bottomRef.current?.scrollIntoView({ block: "end" });
    }
  }, [messageCount]);

  const send = async (text) => {
    try {
      const res = await sendChatMessageApi(activeId, text);
      setThread((t) => t && { ...t, messages: [...t.messages, res.data.message] });
      loadList();
      changed();
    } catch (err) {
      toast.error(err.response?.data?.message || "Message not sent");
      throw err; // keeps the text in the box so nothing is lost
    }
  };

  const startChat = async (text) => {
    const body = { text };
    if (draftAdmin) body.toAdmin = true;
    else if (draftProduct) body.productId = draftProduct;
    else if (draftOrder) {
      body.orderId = draftOrder;
      if (draftSeller) body.sellerId = draftSeller;
    } else if (draftTo) body.userId = draftTo;
    try {
      const res = await startConversationApi(body);
      loadList();
      changed();
      setParams({ c: res.data.conversationId }, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || "Message not sent");
      throw err;
    }
  };

  const removeMessage = async () => {
    const id = msgToDelete;
    setDeleting(true);
    try {
      await deleteChatMessageApi(activeId, id);
      // show the placeholder right away
      setThread((t) => t && { ...t, messages: t.messages.map((m) => (m._id === id ? { ...m, text: "", deleted: true } : m)) });
      setMsgToDelete(null);
      loadList();
      changed();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete the message");
    } finally {
      setDeleting(false);
    }
  };

  const removeChat = async () => {
    setDeleting(true);
    try {
      await deleteConversationApi(activeId);
      setConfirmChat(false);
      toast.success("Chat deleted");
      setParams({});
      loadList();
      changed();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete the chat");
    } finally {
      setDeleting(false);
    }
  };

  const openChat = (id) => setParams({ c: id });
  const back = () => setParams({});
  const showRight = !!activeId || isDraft; // on phones: list OR chat, not both

  const conv = thread?.conversation;
  const other = conv?.other;

  return (
    <div className="page">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-gray-800">Messages</h1>
        {(user?.role === "seller" || user?.role === "buyer") && (
          <Link
            to="/messages?admin=1"
            className="rounded-md border border-primary px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary-soft"
          >
            💬 report to admin
          </Link>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-[320px_1fr]">
        {/* ---------- list ---------- */}
        <div className={`card max-h-[75vh] overflow-y-auto ${showRight ? "hidden md:block" : ""}`}>
          {list === null ? (
            <Loader />
          ) : !list.length ? (
            <p className="p-6 text-center text-sm text-gray-500">
              No chats yet.{" "}
              {user?.role === "buyer"
                ? "Open a product or an order and tap “Message seller”."
                : user?.role === "seller"
                  ? "Open an order and tap “Message buyer”, or use Message admin."
                  : "Use the Message button on the Users page."}
            </p>
          ) : (
            <ul className="divide-y divide-sky-50">
              {list.map((c) => (
                <li key={c._id}>
                  <button
                    onClick={() => openChat(c._id)}
                    className={`flex w-full items-start gap-3 p-3 text-left hover:bg-primary-soft ${
                      c._id === activeId ? "bg-primary-soft" : ""
                    }`}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light font-semibold text-primary-dark">
                      {(c.other?.name || "?").charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-gray-800">{c.other?.name || "Deleted user"}</span>
                        <span className="shrink-0 text-[11px] text-gray-400">{timeLabel(c.lastMessageAt)}</span>
                      </span>
                      <span className="block truncate text-xs text-primary">{c.subject}</span>
                      <span className="flex items-center justify-between gap-2">
                        <span className={`truncate text-sm ${c.unread ? "font-semibold text-gray-800" : "text-gray-500"}`}>
                          {c.lastSender === user?._id ? "You: " : ""}
                          {c.lastMessage}
                        </span>
                        {c.unread > 0 && (
                          <span className="shrink-0 rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                            {c.unread}
                          </span>
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* ---------- chat ---------- */}
        <div className={`card flex h-[75vh] flex-col overflow-hidden ${showRight ? "" : "hidden md:flex"}`}>
          {isDraft ? (
            <>
              <div className="flex items-center gap-3 border-b border-sky-100 p-3">
                <button onClick={back} className="text-primary md:hidden" aria-label="Back">
                  ←
                </button>
                <div className="min-w-0">
                  <p className="font-semibold text-gray-800">New message</p>
                  {draftLabel && <p className="truncate text-xs text-primary">About: {draftLabel}</p>}
                </div>
              </div>
              <div className="flex flex-1 items-center justify-center p-6 text-center text-sm text-gray-500">
                {draftAdmin
                  ? "Write to the Madipro admin: account help, a problem with an order, or anything else."
                  : draftProduct
                  ? "Ask the seller about this product: stock, expiry, how to use it. For medical advice, please talk to a doctor."
                  : draftOrder
                    ? "Write your message about this order."
                    : `Write your first message${draftName ? ` to ${draftName}` : ""}.`}
              </div>
              <Composer onSend={startChat} placeholder="Type your message..." />
            </>
          ) : !activeId ? (
            <div className="flex flex-1 items-center justify-center p-6 text-sm text-gray-400">Select a chat to read it</div>
          ) : loadingThread && !thread ? (
            <Loader />
          ) : !conv ? null : (
            <>
              <div className="flex items-center gap-3 border-b border-sky-100 p-3">
                <button onClick={back} className="text-primary md:hidden" aria-label="Back">
                  ←
                </button>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-semibold text-gray-800">
                    <span className="truncate">{other?.name || "Deleted user"}</span>
                    {other?.role && (
                      <span className="rounded-full bg-primary-light px-2 py-0.5 text-[10px] font-semibold uppercase text-primary-dark">
                        {roleBadge[other.role]}
                      </span>
                    )}
                  </p>
                  <p className="truncate text-xs text-primary">
                    {conv.product ? (
                      <Link to={`/products/${conv.product._id}`} className="hover:underline">
                        About: {conv.subject}
                      </Link>
                    ) : (
                      `About: ${conv.subject}`
                    )}
                  </p>
                </div>
                <button
                  onClick={() => setConfirmChat(true)}
                  className="shrink-0 rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  🗑 Delete chat
                </button>
              </div>

              <div className="flex-1 space-y-2 overflow-y-auto bg-sky-50/40 p-3">
                {thread.messages.map((m) => {
                  const mine = m.sender === user?._id;
                  if (m.deleted) {
                    return (
                      <div key={m._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                        <p className="rounded-2xl border border-dashed border-gray-300 px-3 py-1.5 text-xs italic text-gray-400">
                          🚫 {mine ? "You deleted this message" : "This message was deleted"}
                        </p>
                      </div>
                    );
                  }
                  return (
                    <div key={m._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                          mine ? "rounded-br-sm bg-primary text-white" : "rounded-bl-sm border border-sky-100 bg-white text-gray-800"
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">{m.text}</p>
                        <p className={`mt-1 flex items-center justify-end gap-2 text-[10px] ${mine ? "text-white/70" : "text-gray-400"}`}>
                          {mine && (
                            <button
                              onClick={() => setMsgToDelete(m._id)}
                              className="hover:text-white"
                              aria-label="Delete message"
                              title="Delete message"
                            >
                              🗑
                            </button>
                          )}
                          {timeLabel(m.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {!other || other.isBanned ? (
                <p className="border-t border-sky-100 p-3 text-center text-sm text-gray-500">
                  You can no longer reply to this chat.
                </p>
              ) : (
                <Composer onSend={send} placeholder="Type your message..." />
              )}
            </>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={!!msgToDelete}
        title="Delete message?"
        message="This message will be deleted for everyone in this chat."
        icon="🗑"
        confirmText="Delete"
        loading={deleting}
        onConfirm={removeMessage}
        onCancel={() => setMsgToDelete(null)}
      />
      <ConfirmDialog
        isOpen={confirmChat}
        title="Delete this chat?"
        message="The chat will be removed only for you. The other person keeps their copy. If they write again, the chat comes back with only the new messages."
        icon="🗑"
        confirmText="Delete chat"
        loading={deleting}
        onConfirm={removeChat}
        onCancel={() => setConfirmChat(false)}
      />
    </div>
  );
}
