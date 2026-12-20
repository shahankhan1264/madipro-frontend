import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getMyProducts, deleteProductApi } from "../services/api";
import { assetUrl, formatPrice } from "../utils/assetUrl";
import Loader from "../components/common/Loader";
import DashboardNav, { adminLinks } from "../components/dashboard/DashboardNav";

// Admin sees every seller's products and can remove any of them
export default function ManageProducts() {
  const [products, setProducts] = useState(null);

  const load = () => getMyProducts().then((r) => setProducts(r.data.products)).catch(() => setProducts([]));
  useEffect(() => {
    load();
  }, []);

  const remove = async (p) => {
    if (!window.confirm(`Remove "${p.name}" from the store?`)) return;
    try {
      await deleteProductApi(p._id);
      toast.success("Product removed");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not remove");
    }
  };

  return (
    <div className="page">
      <h1 className="mb-4 text-2xl font-bold text-gray-800">All Products</h1>
      <DashboardNav items={adminLinks} />
      {!products ? (
        <Loader />
      ) : !products.length ? (
        <p className="py-8 text-center text-gray-500">No products yet.</p>
      ) : (
        <div className="space-y-3">
          {products.map((p) => (
            <div key={p._id} className="card flex items-center gap-3 p-3 sm:p-4">
              <img src={assetUrl(p.image)} alt="" className="h-14 w-14 shrink-0 rounded-lg bg-primary-soft object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-gray-800">{p.name}</p>
                <p className="truncate text-sm text-gray-500">
                  {formatPrice(p.price)} · {p.seller?.storeName || p.seller?.name}
                  {p.seller?.isBanned && <span className="ml-1 text-red-500">(seller banned)</span>}
                </p>
              </div>
              <button onClick={() => remove(p)} className="rounded-md bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-100">
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
