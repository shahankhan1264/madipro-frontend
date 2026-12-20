import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import ProductList from "../components/product/ProductList";
import Loader from "../components/common/Loader";

export default function Wishlist() {
  const { items, loading, error } = useSelector((state) => state.wishlist);

  return (
    <div className="page">
      <h1 className="mb-1 text-2xl font-bold text-gray-800">Your Wishlist</h1>
      <p className="mb-5 text-sm text-gray-500">
        {items.length} saved product{items.length === 1 ? "" : "s"}
      </p>

      {loading && !items.length && <Loader />}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !items.length ? (
        <div className="card p-8 text-center">
          <p className="text-gray-600">Your wishlist is empty. Tap the ♥ on any product to save it here.</p>
          <Link
            to="/products"
            className="mt-4 inline-block rounded-md bg-primary px-5 py-2 text-sm font-medium text-white hover:bg-primary-dark"
          >
            Browse products
          </Link>
        </div>
      ) : (
        <ProductList products={items} />
      )}
    </div>
  );
}
