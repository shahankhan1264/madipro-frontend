import { NavLink } from "react-router-dom";

// Horizontally scrollable tab bar - works on phones and desktops
export default function DashboardNav({ items }) {
  return (
    <nav className="mb-6 flex gap-2 overflow-x-auto border-b border-sky-100 pb-2">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium ${
              isActive ? "bg-primary text-white" : "text-gray-600 hover:bg-primary-soft"
            }`
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}

export const adminLinks = [
  { to: "/admin", label: "Overview", end: true },
  { to: "/admin/users", label: "Users & Sellers" },
  { to: "/admin/products", label: "Products" },
  { to: "/admin/categories", label: "Categories" },
  { to: "/admin/orders", label: "Orders" },
  { to: "/admin/seller-applications", label: "Seller Requests" }
];

export const sellerLinks = [
  { to: "/seller", label: "Overview", end: true },
  { to: "/seller/products", label: "My Products", end: true },
  { to: "/seller/orders", label: "Orders", end: true },
  { to: "/seller/products/new", label: "Add Product", end: true }
];