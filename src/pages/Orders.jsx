import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { getMyOrdersApi, cancelOrderApi } from "../services/api";
import { formatPrice } from "../utils/assetUrl";
import Loader from "../components/common/Loader";
import Button from "../components/common/Button";
import ConfirmDialog from "../components/common/ConfirmDialog";

const badge = {
  paid: "bg-emerald-50 text-emerald-700",
  placed: "bg-amber-50 text-amber-700",
  shipped: "bg-sky-50 text-sky-700",
  delivered: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  cancelled: "bg-red-50 text-red-600",
};

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [toCancel, setToCancel] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () =>
    getMyOrdersApi()
      .then((r) => setOrders(r.data.orders))
      .catch(() => setOrders([]));

  useEffect(() => {
    load();
  }, []);

  const confirmCancel = async () => {
    setBusy(true);
    try {
      const res = await cancelOrderApi(toCancel.id);
      toast.success(res.data.message);
      setToCancel(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not cancel the order");
    } finally {
      setBusy(false);
    }
  };

  if (!orders) return <Loader size="lg" />;

  return (
    <div className="page">
      <h1 className="mb-4 text-2xl font-bold text-gray-800">My orders</h1>

      {!orders.length ? (
        <div className="card p-8 text-center">
          <p className="text-gray-500">You have not placed any order yet.</p>
          <Link to="/products" className="mt-3 inline-block font-medium text-primary hover:underline">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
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

              <div className="mt-2 flex justify-between border-t border-sky-100 pt-2 font-semibold">
                <span>Total</span>
                <span className="text-primary-dark">{formatPrice(o.total)}</span>
              </div>
              {o.payment_method === "cod" && o.status !== "cancelled" && (
                <p className="mt-2 text-sm text-gray-500">{o.payment_status === "paid" ? "Cash received" : "Cash on Delivery: payment due"}</p>
              )}

              {o.status !== "pending" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {[...new Map(o.items.filter((i) => i.seller_id).map((i) => [i.seller_id, i])).values()].map((i, _n, all) => (
                    <Link
                      key={i.seller_id}
                      to={`/messages?order=${o.id}${all.length > 1 ? `&seller=${i.seller_id}&name=${encodeURIComponent(i.name)}` : ""}`}
                      className="rounded-md border border-primary px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary-soft"
                    >
                      💬 Message seller{all.length > 1 ? ` (${i.name})` : ""}
                    </Link>
                  ))}
                </div>
              )}

              {o.payment_status === "refunded" && (
                <p className="mt-2 text-sm text-emerald-700">Refund started. It reaches your account in 5-7 working days.</p>
              )}
              {["paid", "pending", "placed"].includes(o.status) && (
                <div className="mt-3 text-right">
                  <Button variant="outline" onClick={() => setToCancel(o)}>
                    Cancel order
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!toCancel}
        title="Cancel this order?"
        icon="🛑"
        tone="danger"
        confirmText="Yes, cancel order"
        loading={busy}
        message={
          toCancel?.status === "paid"
            ? "Your full payment will be refunded to your original payment method in 5-7 working days."
            : toCancel?.status === "placed"
              ? "Your Cash on Delivery order will be cancelled."
              : "This unpaid order will be cancelled."
        }
        onConfirm={confirmCancel}
        onCancel={() => !busy && setToCancel(null)}
      />
    </div>
  );
}