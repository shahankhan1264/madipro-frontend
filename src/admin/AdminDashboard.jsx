import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAdminDashboardApi } from "../services/api";
import { formatPrice } from "../utils/assetUrl";
import DashboardNav, { adminLinks } from "../components/dashboard/DashboardNav";

function Stat({ icon, label, value, tone = "text-gray-800", to }) {
  const body = (
    <div className="card flex h-full items-center gap-3 p-4 transition hover:shadow-md">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xl">{icon}</span>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium uppercase tracking-wide text-gray-400">{label}</p>
        <p className={`truncate text-xl font-bold ${tone}`}>{value}</p>
      </div>
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
}

export default function AdminDashboard() {
  const [d, setD] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getAdminDashboardApi()
      .then((r) => setD(r.data))
      .catch(() => setFailed(true));
  }, []);

  const max = d ? Math.max(...d.sales.daily.map((x) => x.revenue), 1) : 1;
  const roleBadge = { admin: "bg-purple-50 text-purple-700", seller: "bg-sky-50 text-sky-700", buyer: "bg-gray-100 text-gray-600" };

  return (
    <div className="page">
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Admin dashboard</h1>
      <DashboardNav items={adminLinks} />

      {failed ? (
        <p className="text-red-600">Could not load the dashboard. Please refresh.</p>
      ) : !d ? (
        <div className="animate-pulse space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-20 rounded-xl bg-primary-soft" />
            ))}
          </div>
          <div className="h-56 rounded-xl bg-primary-soft" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat icon="👥" label="Buyers" value={d.users.buyer} to="/admin/users" />
            <Stat icon="🏪" label="Sellers" value={d.users.seller} to="/admin/users" />
            <Stat icon="🚫" label="Banned" value={d.users.banned} tone={d.users.banned ? "text-red-600" : "text-gray-800"} to="/admin/users" />
            <Stat icon="🆕" label="New this week" value={d.users.newThisWeek} tone="text-emerald-600" />
            <Stat icon="📦" label="Products" value={`${d.products.active}/${d.products.total}`} to="/admin/products" />
            <Stat icon="⚠️" label="Out of stock" value={d.products.outOfStock} tone={d.products.outOfStock ? "text-amber-600" : "text-gray-800"} to="/admin/products" />
            <Stat icon="✉️" label="Unread messages" value={d.unreadMessages} tone={d.unreadMessages ? "text-primary-dark" : "text-gray-800"} to="/admin/messages" />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <section className="card p-5 lg:col-span-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-semibold text-gray-800">Sales, last 7 days</h2>
                <p className="text-sm text-gray-500">
                  30 days: <b className="text-primary-dark">{formatPrice(d.sales.revenue30)}</b> · {d.sales.orders30} orders
                </p>
              </div>
              <div className="mt-4 flex h-44 items-end gap-2 sm:gap-3">
                {d.sales.daily.map((x) => (
                  <div key={x.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                    <span className="text-[10px] text-gray-400">{x.revenue ? formatPrice(x.revenue) : ""}</span>
                    <div
                      className="w-full rounded-t-md bg-primary/80"
                      style={{ height: `${Math.max((x.revenue / max) * 100, x.revenue ? 4 : 2)}%`, opacity: x.revenue ? 1 : 0.25 }}
                      title={`${x.date}: ${formatPrice(x.revenue)}`}
                    />
                    <span className="text-xs text-gray-500">{x.label}</span>
                  </div>
                ))}
              </div>
              {d.sales.orders30 === 0 && (
                <p className="mt-3 rounded-lg bg-primary-soft p-3 text-center text-sm text-gray-600">
                  Sales will show up here once online payments are switched on.
                </p>
              )}
            </section>

            <section className="card p-5">
              <h2 className="font-semibold text-gray-800">Recent sign-ups</h2>
              <ul className="mt-3 divide-y divide-sky-50">
                {d.recentUsers.map((u) => (
                  <li key={u._id} className="flex items-center gap-3 py-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary-dark">
                      {u.name?.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-gray-800">{u.name}</p>
                      <p className="truncate text-xs text-gray-400">{u.email}</p>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${roleBadge[u.role]}`}>{u.role}</span>
                  </li>
                ))}
              </ul>
              <Link to="/admin/users" className="mt-3 block text-center text-sm font-medium text-primary hover:underline">
                View all users
              </Link>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}