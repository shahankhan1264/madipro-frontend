import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { createOrderApi, verifyPaymentApi } from "../services/api";
import { loadRazorpay } from "../utils/loadRazorpay";
import { assetUrl, formatPrice } from "../utils/assetUrl";
import Button from "../components/common/Button";
import Field from "../components/common/Field";

// Indian mobile number: exactly 10 digits, starting with 6, 7, 8 or 9
const PHONE_REGEX = /^[6-9]\d{9}$/;

// keep digits only; a pasted "+91 98765 43210" or "098765 43210" becomes 9876543210
const cleanPhone = (value) => {
  let digits = value.replace(/\D/g, "");
  if (digits.length > 10) digits = digits.replace(/^(91|0)/, "");
  return digits.slice(0, 10);
};

export default function Checkout() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const items = state?.items || [];

  const [form, setForm] = useState({ name: user?.name || "", phone: "", address: "" });
  const [paying, setPaying] = useState(false);
  const [method, setMethod] = useState("online");

  // opened the page directly with nothing to buy
  if (!items.length) return <Navigate to="/products" replace />;

  // this total is only for display: the server calculates the real one
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const onChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: name === "phone" ? cleanPhone(value) : value });
  };
  const phoneError = form.phone && !PHONE_REGEX.test(form.phone);

  const pay = async (e) => {
    e.preventDefault();
    if (!PHONE_REGEX.test(form.phone)) {
      toast.error("Please enter a valid 10-digit mobile number");
      return;
    }
    setPaying(true);
    try {
      const order = {
        items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
        shipping: form,
        paymentMethod: method,
      };

      if (method === "cod") {
        await createOrderApi(order);
        toast.success("Order placed! Pay when it is delivered.");
        navigate("/orders", { replace: true });
        return;
      }

      if (!(await loadRazorpay())) throw new Error("Could not load the payment window. Check your internet.");

      const { data } = await createOrderApi(order);

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        order_id: data.razorpayOrderId,
        name: "Madipro",
        description: `Order #${data.orderId}`,
        prefill: { name: form.name, email: user?.email, contact: form.phone },
        theme: { color: "#0ea5e9" },
        handler: async (response) => {
          try {
            await verifyPaymentApi(response);
            toast.success("Payment successful! 🎉");
            navigate("/orders", { replace: true });
          } catch (err) {
            toast.error(err.response?.data?.message || "Payment could not be verified. Contact support.");
            setPaying(false);
          }
        },
        modal: { ondismiss: () => setPaying(false) },
      });
      rzp.on("payment.failed", (r) => {
        toast.error(r.error?.description || "Payment failed. Please try again.");
        setPaying(false);
      });
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Could not place the order");
      setPaying(false);
    }
  };

  return (
    <div className="page">
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Checkout</h1>

      <div className="grid gap-6 lg:grid-cols-5">
        <form onSubmit={pay} className="card space-y-4 p-5 sm:p-6 lg:col-span-3">
          <h2 className="text-lg font-semibold text-gray-800">Delivery details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name *">
              <input className="input" name="name" value={form.name} onChange={onChange} required />
            </Field>
            <Field label="Phone *">
              <input
                className="input"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                name="phone"
                placeholder="10-digit mobile number"
                value={form.phone}
                onChange={onChange}
                pattern="[6-9][0-9]{9}"
                title="Enter a 10-digit mobile number"
                aria-invalid={Boolean(phoneError)}
                required
              />
              {phoneError && <span className="mt-1 block text-xs text-red-600">Enter a valid 10-digit mobile number</span>}
            </Field>
          </div>
          <Field label="Full address *" hint="House no, street, city, PIN code">
            <textarea className="input" rows={3} name="address" value={form.address} onChange={onChange} required minLength={10} />
          </Field>

          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-medium text-gray-700">Payment method</legend>
            {[
              ["online", "Pay online", "UPI, cards and netbanking through Razorpay"],
              ["cod", "Cash on Delivery", "Pay in cash when your order arrives"],
            ].map(([value, title, hint]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${
                  method === value ? "border-primary bg-primary-soft" : "border-gray-300"
                }`}
              >
                <input type="radio" name="method" value={value} checked={method === value} onChange={() => setMethod(value)} disabled={paying} className="mt-1" />
                <span>
                  <span className="block text-sm font-medium text-gray-800">{title}</span>
                  <span className="block text-xs text-gray-500">{hint}</span>
                </span>
              </label>
            ))}
          </fieldset>

          <Button type="submit" disabled={paying} className="w-full">
            {paying ? "Please wait..." : method === "cod" ? `Place order (${formatPrice(total)})` : `Pay ${formatPrice(total)}`}
          </Button>
          {method === "online" && <p className="text-center text-xs text-gray-400">🔒 Secure payment by Razorpay</p>}
        </form>

        <aside className="card h-fit p-5 lg:col-span-2">
          <h2 className="mb-3 text-lg font-semibold text-gray-800">Order summary</h2>
          <ul className="space-y-3">
            {items.map((i) => (
              <li key={i.productId} className="flex items-center gap-3">
                <img src={assetUrl(i.image)} alt="" className="h-12 w-12 rounded-md bg-primary-soft object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-gray-800">{i.name}</p>
                  <p className="text-xs text-gray-400">Qty {i.qty}</p>
                </div>
                <span className="text-sm font-medium">{formatPrice(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-sky-100 pt-3 font-semibold">
            <span>Total</span>
            <span className="text-primary-dark">{formatPrice(total)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}