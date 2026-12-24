import { Link } from "react-router-dom";
import WishlistButton from "./WishlistButton";
import Stars from "../common/Stars";
import { assetUrl, formatPrice } from "../../utils/assetUrl";

export default function ProductCard({ product }) {
  const outOfStock = product.stock === 0;
  return (
    <Link
      to={`/products/${product._id}`}
      className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-square w-full bg-primary-soft">
        <img
          src={assetUrl(product.image)}
          alt={product.name}
          loading="lazy"
          onError={(e) => (e.currentTarget.src = "/placeholder.svg")}
          className="h-full w-full object-cover"
        />
        {product.requiresPrescription && (
          <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-primary-dark">
            Rx
          </span>
        )}
        <WishlistButton productId={product._id} className="absolute right-2 top-2" />
      </div>
      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-2 text-sm font-medium text-gray-800">{product.name}</h3>
        {product.seller?.storeName && (
          <p
            className={`mt-1 flex max-w-full items-center gap-1 self-start rounded-md px-2 py-0.5 text-xs font-medium ${
              product.isNearest ? "bg-emerald-100 text-emerald-800" : "bg-amber-50 text-amber-800"
            }`}
          >
            <span aria-hidden="true">🏪</span>
            <span className="truncate">{product.seller.storeName}</span>
            {product.distanceKm !== undefined && <span className="shrink-0">· {product.distanceKm} km</span>}
          </p>
        )}
        {product.isNearest && <p className="mt-1 text-xs font-semibold text-emerald-700">✓ Nearest store</p>}

        {/* rating (only when the product has reviews) */}
        {product.ratingCount > 0 && (
          <div className="mt-1 flex items-center gap-1">
            <Stars value={product.ratingAvg} size="text-sm" />
            <span className="text-xs text-gray-400">({product.ratingCount})</span>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between pt-2">
          <p className="text-base font-bold text-primary-dark">{formatPrice(product.price)}</p>
          {outOfStock && <span className="text-xs font-medium text-red-500">Out of stock</span>}
        </div>
      </div>
    </Link>
  );
}
