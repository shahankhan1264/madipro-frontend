import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { getSellerOrdersApi, updateOrderStatusApi } from "../services/api";
import { formatPrice } from "../utils/assetUrl";
import Button from "../components/common/Button";
import Loader from "../components/common/Loader";
import DashboardNav, { sellerLinks } from "../components/dashboard/DashboardNav";

const tabs = [
  ["", "All"],
  ["paid", "To ship"],
  ["shipped", "Shipped"],
  ["delivered", "Delivered"],
  ["cancelled", "Cancelled"],
];

const badge = {
  paid: "bg-amber-50 text-amber-700",
  placed: "bg-amber-50 text-amber-700",
  shipped: "bg-sky-50 text-sky-700",
  delivered: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-600",
};
const label = { paid: "To ship", placed: "To ship (COD)", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" };

const nextStep = { placed: ["shipped", "Mark as shipped"], paid: ["shipped", "Mark as shipped"], shipped: ["delivered", "Mark as delivered"] };

export default function SellerOrders() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => {
    getSellerOrdersApi({ status, page })
      .then((r) => setData(r.data))
      .catch(() => setData({ orders: [], total: 0, pages: 1, page: 1 }));
  }, [status, page]);

  useEffect(() => {
    load();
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

  return (
    <div className="page">
      <h1 className="mb-4 text-2xl font-bold text-gray-800">My Orders</h1>
      <DashboardNav items={sellerLinks} />

      <div className="mb-4 flex gap-2 overflow-x-auto">
        {tabs.map(([value, text]) => (
          <button
            key={text}
            onClick={() => {
              setStatus(value);
              setPage(1);
            }}
            className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-sm ${
              status === value ? "border-primary bg-primary text-white" : "border-sky-200 text-gray-600 hover:bg-primary-soft"
            }`}
          >
            {text}
          </button>
        ))}
      </div>

      {!data ? (
        <Loader />
      ) : !data.orders.length ? (
        <p className="py-8 text-center text-gray-500">No orders yet.</p>
      ) : (
        <div className="space-y-4">
          {data.orders.map((o) => (
            <div key={o.id} className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-gray-800">Order #{o.id}</p>
                  <p className="text-xs text-gray-400">{new Date(o.created_at).toLocaleString()}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badge[o.status] || badge.paid}`}>
                  {label[o.status] || o.status}
                </span>
              </div>

              <div className="mt-3 text-sm text-gray-600">
                <p className="text-xs font-semibold uppercase text-gray-400">Ship to</p>
                <p>
                  {o.ship_name} · {o.ship_phone}
                </p>
                <p className="break-words text-gray-500">{o.ship_address}</p>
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
                <div className="flex flex-wrap items-center gap-3">
                  <p className="font-semibold text-gray-800">Your items: {formatPrice(o.myTotal)}</p>
                  <Link
                    to={`/messages?order=${o.id}`}
                    className="rounded-md border border-primary px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary-soft"
                  >
                    💬 Message buyer
                  </Link>
                </div>
                {o.payment_method === "cod" && o.status !== "cancelled" && o.status !== "delivered" && (
                  <p className="text-sm text-amber-700">Collect cash on delivery</p>
                )}
                {nextStep[o.status] &&
                  (o.canUpdate ? (
                    <Button onClick={() => changeStatus(o, nextStep[o.status][0])} disabled={busyId === o.id}>
                      {busyId === o.id ? "Saving..." : nextStep[o.status][1]}
                    </Button>
                  ) : (
                    <p className="text-xs text-gray-400">Shared order: the admin updates its status.</p>
                  ))}
              </div>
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
    </div>
  );
}