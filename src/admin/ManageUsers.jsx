import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { getAdminUsers, createSellerApi, setUserBan, deleteUserApi } from "../services/api";
import Button from "../components/common/Button";
import ConfirmDialog from "../components/common/ConfirmDialog";
import Field from "../components/common/Field";
import Modal from "../components/common/Modal";
import Loader from "../components/common/Loader";
import DashboardNav, { adminLinks } from "../components/dashboard/DashboardNav";

const emptySeller = { name: "", email: "", password: "", phone: "", storeName: "" };
const tabs = [["", "All"], ["seller", "Sellers"], ["buyer", "Buyers"], ["admin", "Admins"]];
const quickReasons = ["Fake account", "Policy violation", "Spam / abuse", "Selling fake medicines"];

// what each popup says
const dialogText = (type, user) => {
  const seller = user.role === "seller";
  if (type === "ban") {
    return {
      title: "Ban this user?",
      icon: "🚫",
      tone: "danger",
      confirmText: "Yes, ban",
      message: seller
        ? "They won't be able to log in, and all their products will be hidden from the store."
        : "They won't be able to log in or use their account.",
    };
  }
  if (type === "unban") {
    return {
      title: "Unban this user?",
      icon: "✅",
      tone: "success",
      confirmText: "Yes, unban",
      message: seller
        ? "They can log in again, and their products will be visible in the store."
        : "They will be able to log in again.",
    };
  }
  return {
    title: "Delete this account?",
    icon: "🗑️",
    tone: "danger",
    confirmText: "Delete permanently",
    message: seller
      ? "This permanently deletes the account and ALL their products. This cannot be undone."
      : "This permanently deletes the account and wishlist. This cannot be undone.",
  };
};

export default function ManageUsers() {
  const [users, setUsers] = useState(null);
  const [role, setRole] = useState("");
  const [search, setSearch] = useState("");

  // create seller
  const [open, setOpen] = useState(false);
  const [seller, setSeller] = useState(emptySeller);
  const [saving, setSaving] = useState(false);

  // ban / unban / delete popup
  const [dialog, setDialog] = useState(null); // { type: "ban" | "unban" | "delete", user }
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    getAdminUsers({ role, search })
      .then((r) => setUsers(r.data.users))
      .catch(() => setUsers([]));
  }, [role, search]);

  useEffect(() => {
    const t = setTimeout(load, 250); // small debounce for the search box
    return () => clearTimeout(t);
  }, [load]);

  const openDialog = (type, user) => {
    setReason("");
    setDialog({ type, user });
  };
  const closeDialog = () => !busy && setDialog(null);

  const confirmAction = async () => {
    const { type, user } = dialog;
    setBusy(true);
    try {
      if (type === "delete") {
        const res = await deleteUserApi(user._id);
        const n = res.data.removedProducts;
        toast.success(n ? `${user.name} deleted along with ${n} product${n > 1 ? "s" : ""}` : `${user.name} deleted`);
      } else {
        const ban = type === "ban";
        await setUserBan(user._id, ban, ban ? reason.trim() : "");
        toast.success(ban ? `${user.name} has been banned` : `${user.name} can log in again`);
      }
      setDialog(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    } finally {
      setBusy(false);
    }
  };

  const createSeller = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createSellerApi(seller);
      toast.success("Seller account created");
      setSeller(emptySeller);
      setOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not create seller");
    } finally {
      setSaving(false);
    }
  };

  const set = (e) => setSeller({ ...seller, [e.target.name]: e.target.value });
  const text = dialog ? dialogText(dialog.type, dialog.user) : null;

  return (
    <div className="page">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-800">Users & Sellers</h1>
        <Button onClick={() => setOpen(true)}>+ Create seller</Button>
      </div>
      <DashboardNav items={adminLinks} />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-2 overflow-x-auto">
          {tabs.map(([value, label]) => (
            <button
              key={label}
              onClick={() => setRole(value)}
              className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-sm ${
                role === value ? "border-primary bg-primary text-white" : "border-sky-200 text-gray-600 hover:bg-primary-soft"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          className="input sm:ml-auto sm:max-w-xs"
          placeholder="Search name, email, store..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {!users ? (
        <Loader />
      ) : !users.length ? (
        <p className="py-8 text-center text-gray-500">No users found.</p>
      ) : (
        <div className="space-y-3">
          {users.map((u) => (
            <div key={u._id} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-medium text-gray-800">
                  {u.name}
                  <span className="rounded-full bg-primary-light px-2 py-0.5 text-[10px] font-semibold uppercase text-primary-dark">
                    {u.role}
                  </span>
                  {u.isBanned && (
                    <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-red-600">
                      Banned
                    </span>
                  )}
                </p>
                <p className="break-all text-sm text-gray-500">
                  {u.email}
                  {u.phone ? ` · ${u.phone}` : ""}
                </p>
                {u.storeName && <p className="text-sm text-gray-500">Store: {u.storeName}</p>}
              </div>

              {u.role !== "admin" && (
                <div className="flex gap-2">
                  {!u.isBanned && (
                    <Link
                      to={`/messages?to=${u._id}&name=${encodeURIComponent(u.storeName || u.name)}`}
                      className="flex flex-1 items-center justify-center rounded-md border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary-soft sm:flex-none"
                    >
                      Message
                    </Link>
                  )}
                  <Button
                    variant={u.isBanned ? "success" : "danger"}
                    onClick={() => openDialog(u.isBanned ? "unban" : "ban", u)}
                    className="flex-1 sm:flex-none"
                  >
                    {u.isBanned ? "Unban" : "Ban"}
                  </Button>
                  <button
                    onClick={() => openDialog("delete", u)}
                    aria-label={`Delete ${u.name}`}
                    className="flex-1 rounded-md border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 sm:flex-none"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ban / unban / delete popup */}
      {dialog && (
        <ConfirmDialog
          isOpen
          title={text.title}
          icon={text.icon}
          tone={text.tone}
          message={text.message}
          confirmText={text.confirmText}
          requireText={dialog.type === "delete" ? "DELETE" : undefined}
          loading={busy}
          onConfirm={confirmAction}
          onCancel={closeDialog}
        >
          {/* who is affected */}
          <div className="flex items-center gap-3 rounded-xl border border-sky-100 bg-primary-soft p-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-white">
              {dialog.user.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-gray-800">{dialog.user.name}</p>
              <p className="truncate text-xs text-gray-500">{dialog.user.email}</p>
            </div>
            <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold uppercase text-primary-dark">
              {dialog.user.role}
            </span>
          </div>

          {/* ban reason */}
          {dialog.type === "ban" && (
            <div className="mt-3">
              <label className="mb-1 block text-sm font-medium text-gray-700">Reason (optional)</label>
              <div className="mb-2 flex flex-wrap gap-2">
                {quickReasons.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setReason(r)}
                    className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                      reason === r
                        ? "border-primary bg-primary text-white"
                        : "border-sky-200 text-gray-600 hover:bg-primary-soft"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <textarea
                className="input"
                rows={2}
                maxLength={200}
                placeholder="Write a reason..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          )}

          {dialog.type === "delete" && (
            <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
              Tip: if you may need this account later, use <b>Ban</b> instead. A banned account can be unbanned, a
              deleted one can't come back.
            </p>
          )}
        </ConfirmDialog>
      )}

      {/* create seller */}
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Create seller account">
        <form onSubmit={createSeller} className="space-y-3">
          <Field label="Owner name *"><input className="input" name="name" value={seller.name} onChange={set} required /></Field>
          <Field label="Store name *"><input className="input" name="storeName" value={seller.storeName} onChange={set} required /></Field>
          <Field label="Email *"><input className="input" type="email" name="email" value={seller.email} onChange={set} required /></Field>
          <Field label="Phone"><input className="input" type="tel" name="phone" value={seller.phone} onChange={set} /></Field>
          <Field label="Temporary password *" hint="Share it with the seller; they can change it from their profile.">
            <input className="input" type="text" name="password" minLength={8} value={seller.password} onChange={set} required />
          </Field>
          <Button type="submit" disabled={saving} className="w-full">{saving ? "Creating..." : "Create seller"}</Button>
        </form>
      </Modal>
    </div>
  );
}