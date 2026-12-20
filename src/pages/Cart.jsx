import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setQty, removeFromCart, clearCart } from "../redux/slices/cartSlice";
import { assetUrl, formatPrice } from "../utils/assetUrl";
import { PAYMENTS_ENABLED } from "../utils/features";
import Button from "../components/common/Button";

export default function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector((s) => s.cart.items);

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const count = items.reduce((n, i) => n + i.qty, 0);

  if (!items.length) {
    return (
      <div className="page">
        <div className="card mx-auto max-w-md p-8 text-center">
          <p className="text-5xl">🛒</p>
          <h1 className="mt-3 text-xl font-bold text-gray-800">Your cart is empty</h1>
          <p className="mt-1 text-sm text-gray-500">Add some medicines and they will show up here.</p>
          <Link to="/products" className="mt-4 inline-block font-semibold text-primary hover:underline">
            Browse products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">
          My cart <span className="text-base font-normal text-gray-400">({count} items)</span>
        </h1>
        <button onClick={() => dispatch(clearCart())} className="text-sm text-red-500 hover:underline">
          Clear cart
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ul className="space-y-3 lg:col-span-2">
          {items.map((i) => (
            <li key={i.productId} className="card flex gap-3 p-3 sm:gap-4 sm:p-4">
              <Link to={`/products/${i.productId}`} className="shrink-0">
                <img
                  src={assetUrl(i.image)}
                  alt={i.name}
                  onError={(e) => (e.currentTarget.src = "/placeholder.svg")}
                  className="h-20 w-20 rounded-lg bg-primary-soft object-cover sm:h-24 sm:w-24"
                />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col">
                <Link to={`/products/${i.productId}`} className="truncate font-medium text-gray-800 hover:text-primary">
                  {i.name}
                </Link>
                {i.requiresPrescription && <span className="text-xs text-amber-600">Rx medicine</span>}
                <p className="text-sm text-gray-500">{formatPrice(i.price)} each</p>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                  <div className="flex items-center rounded-full border border-sky-200">
                    <button
                      onClick={() => dispatch(setQty({ productId: i.productId, qty: i.qty - 1 }))}
                      disabled={i.qty <= 1}
                      aria-label="Decrease quantity"
                      className="h-8 w-8 rounded-l-full text-primary hover:bg-primary-soft disabled:text-gray-300"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{i.qty}</span>
                    <button
                      onClick={() => dispatch(setQty({ productId: i.productId, qty: i.qty + 1 }))}
                      disabled={i.qty >= Math.min(i.stock || 1, 10)}
                      aria-label="Increase quantity"
                      className="h-8 w-8 rounded-r-full text-primary hover:bg-primary-soft disabled:text-gray-300"
                    >
                      +
                    </button>
                  </div>

                  <span className="font-semibold text-primary-dark">{formatPrice(i.price * i.qty)}</span>
                  <button
                    onClick={() => dispatch(removeFromCart(i.productId))}
                    className="text-sm text-red-500 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="card h-fit p-5 lg:sticky lg:top-24">
          <h2 className="mb-3 text-lg font-semibold text-gray-800">Order summary</h2>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Items ({count})</span>
            <span>{formatPrice(total)}</span>
          </div>
          <div className="mt-3 flex justify-between border-t border-sky-100 pt-3 text-lg font-bold">
            <span>Total</span>
            <span className="text-primary-dark">{formatPrice(total)}</span>
          </div>

          <Button
            className="mt-4 w-full"
            disabled={!PAYMENTS_ENABLED}
            onClick={() => navigate("/checkout", { state: { items } })}
          >
            {PAYMENTS_ENABLED ? "Proceed to checkout" : "Checkout coming soon"}
          </Button>
          <Link to="/products" className="mt-3 block text-center text-sm text-primary hover:underline">
            Continue shopping
          </Link>
          <p className="mt-3 text-xs text-gray-400">Final price and stock are checked again at checkout.</p>
        </aside>
      </div>
    </div>
  );
}