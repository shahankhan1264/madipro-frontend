import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { getMyProducts, deleteProductApi } from "../services/api";
import { assetUrl, formatPrice } from "../utils/assetUrl";
import Loader from "../components/common/Loader";
import DashboardNav, { sellerLinks } from "../components/dashboard/DashboardNav";

export default function SellerProducts() {
  const [products, setProducts] = useState(null);

  const load = () =>
    getMyProducts()
      .then((r) => setProducts(r.data.products))
      .catch(() => setProducts([]));

  useEffect(() => {
    load();
  }, []);

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    try {
      await deleteProductApi(p._id);
      toast.success("Product deleted");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete");
    }
  };

  return (
    <div className="page">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-800">My Products</h1>
        <Link to="/seller/products/new" className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark">
          + Add
        </Link>
      </div>
      <DashboardNav items={sellerLinks} />

      {!products ? (
        <Loader />
      ) : !products.length ? (
        <p className="py-8 text-center text-gray-500">You haven't added any products yet.</p>
      ) : (
        <div className="space-y-3">
          {products.map((p) => (
            <div key={p._id} className="card flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:p-4">
              <div className="flex flex-1 items-center gap-3">
                <img src={assetUrl(p.image)} alt="" className="h-16 w-16 shrink-0 rounded-lg bg-primary-soft object-cover" />
                <div className="min-w-0">
                  <p className="truncate font-medium text-gray-800">{p.name}</p>
                  <p className="text-sm text-gray-500">
                    {formatPrice(p.price)} · Stock {p.stock} · {p.category?.name}
                  </p>
                  {!p.isActive && <span className="text-xs font-medium text-amber-600">Hidden from store</span>}
                </div>
              </div>
              <div className="flex gap-2">
                <Link to={`/seller/products/${p._id}/edit`} className="flex-1 rounded-md border border-primary px-4 py-1.5 text-center text-sm font-medium text-primary hover:bg-primary-soft sm:flex-none">
                  Edit
                </Link>
                <button onClick={() => remove(p)} className="flex-1 rounded-md bg-red-50 px-4 py-1.5 text-sm font-medium text-red-600 hover:bg-red-100 sm:flex-none">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
