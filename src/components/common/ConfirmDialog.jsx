import { useEffect, useState } from "react";
import Modal from "./Modal";
import Button from "./Button";

// Reusable confirm popup.
//  tone: "danger" (red) | "success" (green)
//  requireText: user must type this word before the confirm button works (e.g. "DELETE")
export default function ConfirmDialog({
  isOpen,
  title,
  message,
  icon = "❓",
  tone = "danger",
  confirmText = "Confirm",
  requireText,
  loading = false,
  onConfirm,
  onCancel,
  children,
}) {
  const [typed, setTyped] = useState("");

  useEffect(() => {
    if (isOpen) setTyped("");
  }, [isOpen]);

  // Esc closes the popup
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === "Escape" && !loading && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, loading, onCancel]);

  const locked = Boolean(requireText) && typed.trim() !== requireText;

  return (
    <Modal isOpen={isOpen} onClose={loading ? () => {} : onCancel} title={title}>
      <div className="text-center">
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full text-3xl ${
            tone === "success" ? "bg-emerald-50" : "bg-red-50"
          }`}
        >
          {icon}
        </div>
        {message && <p className="mt-3 text-sm text-gray-600">{message}</p>}
      </div>

      {children && <div className="mt-4">{children}</div>}

      {requireText && (
        <div className="mt-4">
          <label className="mb-1 block text-sm text-gray-600">
            Type <span className="font-bold text-red-600">{requireText}</span> to confirm
          </label>
          <input
            className="input"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            autoFocus
          />
        </div>
      )}

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button
          variant={tone === "success" ? "success" : "danger"}
          onClick={onConfirm}
          disabled={locked || loading}
        >
          {loading ? "Please wait..." : confirmText}
        </Button>
      </div>
    </Modal>
  );
}
