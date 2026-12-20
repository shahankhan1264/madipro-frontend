// Expects a `total` prop
// TODO: wire up to real cart total + checkout flow once Cart/Orders backend is built
export default function CartSummary({ total = 0 }) {
  return (
    <div className="card p-4">
      <div className="flex justify-between text-sm text-gray-600">
        <span>Subtotal</span>
        <span>₹{total}</span>
      </div>
      <button className="mt-4 w-full rounded-md bg-primary py-2 text-sm font-medium text-white hover:bg-primary-dark">
        Proceed to Checkout
      </button>
    </div>
  );
}
