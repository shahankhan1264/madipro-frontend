import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getMyProducts, deleteProductApi } from "../services/api";
import { assetUrl, formatPrice } from "../utils/assetUrl";
import Loader from "../components/common/Loader";
import ConfirmDialog from "../components/common/ConfirmDialog";
import DashboardNav, { adminLinks } from "../components/dashboard/DashboardNav";

// Admin sees every seller's products and can remove any of them
export default function ManageProducts() {
  const [products, setProducts] = useState(null);
  const [toRemove, setToRemove] = useState(null); // product waiting for confirmation
  const [removing, setRemoving] = useState(false);

  const load = () => getMyProducts().then((r) => setProducts(r.data.products)).catch(() => setProducts([]));
  useEffect(() => {
    load();
  }, []);

  const confirmRemove = async () => {
    setRemoving(true);
    try {
      await deleteProductApi(toRemove._id);
      toast.success("Product removed");
      setToRemove(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not remove");
    } finally {
      setRemoving(false);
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
              <button onClick={() => setToRemove(p)} className="rounded-md bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-100">
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!toRemove}
        title="Remove this product?"
        icon="🗑️"
        tone="danger"
        confirmText="Yes, remove"
        loading={removing}
        message="This seller's product will be permanently removed from the store. This cannot be undone."
        onConfirm={confirmRemove}
        onCancel={() => setToRemove(null)}
      >
        {toRemove && (
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
            <img src={assetUrl(toRemove.image)} alt="" className="h-14 w-14 shrink-0 rounded-lg bg-primary-soft object-cover" />
            <div className="min-w-0">
              <p className="truncate font-medium text-gray-800">{toRemove.name}</p>
              <p className="truncate text-sm text-gray-500">{toRemove.seller?.storeName || toRemove.seller?.name}</p>
              <p className="text-sm text-gray-500">{formatPrice(toRemove.price)}</p>
            </div>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
