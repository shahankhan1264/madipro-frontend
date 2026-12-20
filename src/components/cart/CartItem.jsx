// Expects an `item` prop: { product, quantity }
// TODO: wire up quantity update / remove actions to cartSlice once Cart backend is built
export default function CartItem({ item }) {
  return (
    <div className="flex items-center justify-between border-b py-3">
      <div className="flex items-center gap-3">
        <img src={item.product?.image || "/placeholder.svg"} alt="" className="h-14 w-14 rounded object-cover" />
        <div>
          <p className="font-medium text-gray-800">{item.product?.name}</p>
          <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
        </div>
      </div>
      <p className="font-semibold text-primary">₹{(item.product?.price || 0) * item.quantity}</p>
    </div>
  );
}
