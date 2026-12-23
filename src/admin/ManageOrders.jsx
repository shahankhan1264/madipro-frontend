import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getAdminOrdersApi, updateOrderStatusApi, cancelOrderApi } from "../services/api";
import { formatPrice } from "../utils/assetUrl";
import Button from "../components/common/Button";
import Loader from "../components/common/Loader";
import ConfirmDialog from "../components/common/ConfirmDialog";
import DashboardNav, { adminLinks } from "../components/dashboard/DashboardNav";

const tabs = [
  ["", "All"],
  ["pending", "Unpaid"],
  ["placed", "COD new"],
  ["paid", "Paid"],
  ["shipped", "Shipped"],
  ["delivered", "Delivered"],
  ["cancelled", "Cancelled"],
];

const badge = {
  paid: "bg-emerald-50 text-emerald-700",
  placed: "bg-amber-50 text-amber-700",
  shipped: "bg-sky-50 text-sky-700",
  delivered: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  cancelled: "bg-red-50 text-red-600",
};

// the one next step an order can take (matches the backend rules)
const nextStep = { placed: ["shipped", "Mark as shipped"], paid: ["shipped", "Mark as shipped"], shipped: ["delivered", "Mark as delivered"] };

export default function ManageOrders() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null);
  const [toCancel, setToCancel] = useState(null);

  const load = useCallback(() => {
    getAdminOrdersApi({ status, search, page })
      .then((r) => setData(r.data))
      .catch(() => setData({ orders: [], total: 0, pages: 1 }));
  }, [status, search, page]);

  useEffect(() => {
    const t = setTimeout(load, 250); // small debounce for the search box
    return () => clearTimeout(t);
  }, [load]);

  const changeStatus = async (order, next) => {
    setBusyId(order.id);
    try {
      await updateOrderStatusApi(order.id, next);
      toast.success(`Order #${order.id} marked as ${next}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update the order");
    } finally {
      setBusyId(null);
    }
  };

  const confirmCancel = async () => {
    setBusyId(toCancel.id);
    try {
      const res = await cancelOrderApi(toCancel.id);
      toast.success(res.data.message);
      setToCancel(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not cancel the order");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="page">
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Manage Orders</h1>
      <DashboardNav items={adminLinks} />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-2 overflow-x-auto">
          {tabs.map(([value, label]) => (
            <button
              key={label}
              onClick={() => {
                setStatus(value);
                setPage(1);
              }}
              className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-sm ${
                status === value ? "border-primary bg-primary text-white" : "border-sky-200 text-gray-600 hover:bg-primary-soft"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          className="input sm:ml-auto sm:max-w-xs"
          placeholder="Order no, name or phone..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {!data ? (
        <Loader />
      ) : !data.orders.length ? (
        <p className="py-8 text-center text-gray-500">No orders found.</p>
      ) : (
        <div className="space-y-4">
          {data.orders.map((o) => (
            <div key={o.id} className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-gray-800">Order #{o.id}</p>
                  <p className="text-xs text-gray-400">{new Date(o.created_at).toLocaleString()}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${badge[o.status] || badge.pending}`}>
                  {o.status === "pending" ? "Payment not completed" : o.status === "placed" ? "Order placed (COD)" : o.status}
                </span>
              </div>

              <div className="mt-3 grid gap-3 text-sm text-gray-600 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-400">Buyer</p>
                  <p>{o.buyer ? `${o.buyer.name} (${o.buyer.email})` : "Deleted user"}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-400">Ship to</p>
                  <p>
                    {o.ship_name} · {o.ship_phone}
                  </p>
                  <p className="break-words text-gray-500">{o.ship_address}</p>
                </div>
              </div>

              <ul className="mt-3 divide-y divide-sky-50 text-sm">
                {o.items.map((i) => (
                  <li key={i.id} className="flex justify-between gap-3 py-2">
                    <span className="min-w-0 truncate text-gray-700">
                      {i.name} <span className="text-gray-400">× {i.qty}</span>
                    </span>
                    <span>{formatPrice(i.price * i.qty)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="font-semibold text-gray-800">Total: {formatPrice(o.total)}</p>
                <div className="flex flex-wrap gap-2">
                  {["paid", "pending", "placed"].includes(o.status) && (
                    <Button variant="outline" onClick={() => setToCancel(o)} disabled={busyId === o.id}>
                      Cancel order
                    </Button>
                  )}
                  {nextStep[o.status] && (
                    <Button onClick={() => changeStatus(o, nextStep[o.status][0])} disabled={busyId === o.id}>
                      {busyId === o.id ? "Saving..." : nextStep[o.status][1]}
                    </Button>
                  )}
                </div>
              </div>
              {o.payment_method === "cod" && o.status !== "cancelled" && (
                <p className="mt-2 text-sm text-gray-500">{o.payment_status === "paid" ? "Cash received" : "Cash on Delivery: payment due"}</p>
              )}
              {o.payment_status === "refunded" && <p className="mt-2 text-sm text-emerald-700">Refunded to the buyer.</p>}
            </div>
          ))}

          {data.pages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2 text-sm">
              <button className="rounded border border-sky-200 px-3 py-1.5 disabled:opacity-40" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                Previous
              </button>
              <span className="text-gray-500">
                Page {data.page} of {data.pages}
              </span>
              <button className="rounded border border-sky-200 px-3 py-1.5 disabled:opacity-40" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>
                Next
              </button>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!toCancel}
        title="Cancel this order?"
        icon="🛑"
        tone="danger"
        confirmText="Yes, cancel order"
        loading={busyId === toCancel?.id}
        message={
          toCancel?.status === "paid"
            ? "The buyer will be fully refunded through Razorpay and the stock will be put back."
            : toCancel?.status === "placed"
              ? "This Cash on Delivery order will be cancelled and the stock will be put back."
              : "This unpaid order will be cancelled."
        }
        onConfirm={confirmCancel}
        onCancel={() => setToCancel(null)}
      />
    </div>
  );
}