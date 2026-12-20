import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { getSellerDashboardApi } from "../services/api";
import { assetUrl, formatPrice } from "../utils/assetUrl";
import DashboardNav, { sellerLinks } from "../components/dashboard/DashboardNav";

function Stat({ icon, label, value, tone = "text-gray-800" }) {
  return (
    <div className="card flex items-center gap-3 p-4">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xl">{icon}</span>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium uppercase tracking-wide text-gray-400">{label}</p>
        <p className={`truncate text-xl font-bold ${tone}`}>{value}</p>
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-20 rounded-xl bg-primary-soft" />
        ))}
      </div>
      <div className="h-56 rounded-xl bg-primary-soft" />
    </div>
  );
}

export default function SellerDashboard() {
  const { user } = useSelector((s) => s.auth);
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getSellerDashboardApi()
      .then((r) => setData(r.data))
      .catch(() => setFailed(true));
  }, []);

  const s = data?.stats;
  const sales = data?.sales;
  const maxDay = sales ? Math.max(...sales.daily.map((d) => d.revenue), 1) : 1;
  const hasSales = sales && (sales.orders30 > 0 || sales.topProducts.length > 0);

  return (
    <div className="page">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Seller dashboard</h1>
          <p className="text-sm text-gray-500">Welcome back{user?.storeName ? `, ${user.storeName}` : user?.name ? `, ${user.name}` : ""}.</p>
        </div>
        <Link
          to="/seller/products/new"
          className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          + Add product
        </Link>
      </div>
      <DashboardNav items={sellerLinks} />

      {failed ? (
        <p className="text-red-600">Could not load the dashboard. Please refresh.</p>
      ) : !data ? (
        <Skeleton />
      ) : (
        <div className="space-y-6">
          {/* numbers */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat icon="📦" label="Products" value={s.totalProducts} />
            <Stat icon="✅" label="Active" value={s.activeProducts} tone="text-emerald-600" />
            <Stat icon="⚠️" label="Out of stock" value={s.outOfStock} tone={s.outOfStock ? "text-red-600" : "text-gray-800"} />
            <Stat icon="🏷️" label="Stock value" value={formatPrice(s.inventoryValue)} />
            <Stat icon="💰" label="Revenue (30 days)" value={formatPrice(sales.revenue30)} tone="text-primary-dark" />
            <Stat icon="🛍️" label="Units sold (30 days)" value={sales.units30} />
            <Stat icon="🧾" label="Orders (30 days)" value={sales.orders30} />
            <Stat icon="📉" label="Low stock" value={data.lowStock.length} tone={data.lowStock.length ? "text-amber-600" : "text-gray-800"} />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* chart */}
            <section className="card p-5 lg:col-span-2">
              <h2 className="font-semibold text-gray-800">Revenue, last 7 days</h2>
              <div className="mt-4 flex h-44 items-end gap-2 sm:gap-3">
                {sales.daily.map((d) => (
                  <div key={d.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                    <span className="text-[10px] text-gray-400">{d.revenue ? formatPrice(d.revenue) : ""}</span>
                    <div
                      className="w-full rounded-t-md bg-primary/80"
                      style={{ height: `${Math.max((d.revenue / maxDay) * 100, d.revenue ? 4 : 2)}%`, opacity: d.revenue ? 1 : 0.25 }}
                      title={`${d.date}: ${formatPrice(d.revenue)}`}
                    />
                    <span className="text-xs text-gray-500">{d.label}</span>
                  </div>
                ))}
              </div>
              {!hasSales && (
                <p className="mt-3 rounded-lg bg-primary-soft p-3 text-center text-sm text-gray-600">
                  Sales will show up here once online payments are switched on.
                </p>
              )}
            </section>

            {/* top products */}
            <section className="card p-5">
              <h2 className="font-semibold text-gray-800">Top selling</h2>
              {!sales.topProducts.length ? (
                <p className="mt-3 text-sm text-gray-400">No sales yet.</p>
              ) : (
                <ol className="mt-3 space-y-3">
                  {sales.topProducts.map((t, i) => (
                    <li key={t._id} className="flex items-center gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary-dark">
                        {i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-gray-800">{t.name}</p>
                        <p className="text-xs text-gray-400">{t.units} sold</p>
                      </div>
                      <span className="text-sm font-semibold">{formatPrice(t.revenue)}</span>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>

          {/* low stock */}
          <section className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-800">Low stock alert</h2>
              <span className="text-xs text-gray-400">{data.lowStockLimit} or fewer left</span>
            </div>
            {!data.lowStock.length ? (
              <p className="mt-3 text-sm text-emerald-600">All good. Nothing is running low. 🎉</p>
            ) : (
              <ul className="mt-3 divide-y divide-sky-50">
                {data.lowStock.map((p) => (
                  <li key={p._id} className="flex items-center gap-3 py-2">
                    <img
                      src={assetUrl(p.image)}
                      alt=""
                      onError={(e) => (e.currentTarget.src = "/placeholder.svg")}
                      className="h-10 w-10 rounded-md bg-primary-soft object-cover"
                    />
                    <p className="min-w-0 flex-1 truncate text-sm text-gray-800">{p.name}</p>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        p.stock <= 0 ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {p.stock <= 0 ? "Out of stock" : `${p.stock} left`}
                    </span>
                    <Link to={`/seller/products/${p._id}/edit`} className="text-sm font-medium text-primary hover:underline">
                      Restock
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}