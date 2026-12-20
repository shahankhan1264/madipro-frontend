import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { addWishlistApi, removeWishlistApi } from "../../services/api";
import { fetchWishlist } from "../../redux/slices/wishlistSlice";
import { addToCart } from "../../redux/slices/cartSlice";
import { assetUrl, formatPrice } from "../../utils/assetUrl";
import Button from "../common/Button";
import Stars from "../common/Stars";
import { PAYMENTS_ENABLED } from "../../utils/features";

export default function ProductDetails({ product }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const wishlist = useSelector((s) => s.wishlist);

  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState("");
  const [savingWish, setSavingWish] = useState(false);

  // new product: reset quantity and picture
  useEffect(() => {
    setQty(1);
    setActiveImg(product?.image || "");
  }, [product?._id, product?.image]);

  if (!product) return null;

  const isBuyer = user?.role === "buyer";
  const canShop = !user || isBuyer; // seller/admin do not buy
  const inStock = product.stock > 0;
  const maxQty = Math.min(product.stock || 1, 10);
  const pictures = [product.image, ...(product.images || [])].filter(Boolean);
  const seller = product.seller && typeof product.seller === "object" ? product.seller : null;
  const shop = seller?.storeName || seller?.name;

  // works whether the slice stores product objects or just ids
  const list = wishlist?.items || wishlist?.products || [];
  const inWishlist = list.some((p) => (p?._id || p) === product._id);

  const toggleWishlist = async () => {
    if (!user) return navigate("/login");
    setSavingWish(true);
    try {
      if (inWishlist) await removeWishlistApi(product._id);
      else await addWishlistApi(product._id);
      await dispatch(fetchWishlist());
      toast.success(inWishlist ? "Removed from wishlist" : "Added to wishlist ❤️");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update wishlist");
    } finally {
      setSavingWish(false);
    }
  };

  const handleAddToCart = () => {
    if (!user) return navigate("/login");
    dispatch(addToCart({ product, qty }));
    toast.success("Added to cart 🛒");
  };

  const buyNow = () => {
    if (!user) return navigate("/login");
    navigate("/checkout", {
      state: {
        items: [
          {
            productId: product._id,
            name: product.name,
            price: product.price,
            image: product.image,
            requiresPrescription: product.requiresPrescription,
            qty,
          },
        ],
      },
    });
  };

  return (
    <div className="grid gap-6 md:grid-cols-2 md:gap-10">
      {/* pictures */}
      <div>
        <div className="card flex aspect-square items-center justify-center overflow-hidden bg-primary-soft">
          <img
            src={assetUrl(activeImg || product.image)}
            alt={product.name}
            onError={(e) => (e.currentTarget.src = "/placeholder.svg")}
            className="h-full w-full object-cover"
          />
        </div>
        {pictures.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
            {pictures.map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setActiveImg(src)}
                className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                  (activeImg || product.image) === src ? "border-primary" : "border-transparent"
                }`}
              >
                <img src={assetUrl(src)} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* details */}
      <div>
        {product.category?.name && (
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">{product.category.name}</p>
        )}
        <h1 className="mt-1 text-2xl font-bold text-gray-800 sm:text-3xl">{product.name}</h1>
        {product.brand && <p className="text-sm text-gray-500">by {product.brand}</p>}

        {/* rating */}
        {product.ratingCount > 0 ? (
          <div className="mt-1 flex items-center gap-2">
            <Stars value={product.ratingAvg} />
            <span className="text-sm text-gray-500">
              {product.ratingAvg.toFixed(1)} ({product.ratingCount} review{product.ratingCount > 1 ? "s" : ""})
            </span>
          </div>
        ) : (
          <p className="mt-1 text-sm text-gray-400">No reviews yet</p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-3xl font-extrabold text-primary-dark">{formatPrice(product.price)}</span>
          {product.unit && <span className="text-sm text-gray-400">/ {product.unit}</span>}
          {product.requiresPrescription && (
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              Rx · Prescription recommended
            </span>
          )}
        </div>

        <p className={`mt-2 text-sm font-medium ${inStock ? "text-emerald-600" : "text-red-600"}`}>
          {inStock ? (product.stock <= 5 ? `Only ${product.stock} left` : "In stock") : "Out of stock"}
        </p>

        {shop && (
          <p className="mt-3 text-sm text-gray-600">
            Sold by <span className="font-semibold text-gray-800">{shop}</span>
            {canShop && seller?._id && (
              <button
                type="button"
                onClick={() => navigate(user ? `/messages?product=${product._id}` : "/login")}
                className="ml-3 font-medium text-primary hover:underline"
              >
                💬 Message seller
              </button>
            )}
          </p>
        )}

        {/* buttons: right below "Sold by" */}
        {canShop && (
          <div className="mt-4 space-y-3">
            {inStock && (
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-700">Quantity</span>
                <div className="flex items-center rounded-full border border-sky-200">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    aria-label="Decrease quantity"
                    className="h-9 w-9 rounded-l-full text-lg text-primary hover:bg-primary-soft disabled:text-gray-300"
                  >
                    −
                  </button>
                  <span className="w-10 text-center font-semibold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                    disabled={qty >= maxQty}
                    aria-label="Increase quantity"
                    className="h-9 w-9 rounded-r-full text-lg text-primary hover:bg-primary-soft disabled:text-gray-300"
                  >
                    +
                  </button>
                </div>
                <span className="text-sm text-gray-500">
                  Total <b className="text-primary-dark">{formatPrice(product.price * qty)}</b>
                </span>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button onClick={handleAddToCart} disabled={!inStock} className="flex-1">
                {inStock ? "Add to cart" : "Out of stock"}
              </Button>
              <Button onClick={buyNow} disabled={!inStock || !PAYMENTS_ENABLED} className="flex-1">
                {PAYMENTS_ENABLED ? "Buy now" : "Buy now (soon)"}
              </Button>
              <button
                type="button"
                onClick={toggleWishlist}
                disabled={savingWish}
                aria-pressed={inWishlist}
                className={`flex flex-1 items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold transition disabled:opacity-60 ${
                  inWishlist
                    ? "border-red-200 bg-red-50 text-red-600"
                    : "border-primary text-primary hover:bg-primary-soft"
                }`}
              >
                <span className="text-lg leading-none">{inWishlist ? "♥" : "♡"}</span>
                {inWishlist ? "In wishlist" : "Wishlist"}
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 border-t border-sky-100 pt-4">
          <h2 className="mb-1 font-semibold text-gray-800">Description</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-gray-600">{product.description}</p>
        </div>
      </div>
    </div>
  );
}