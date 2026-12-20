import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { roleHome } from "../layout/Navbar";
import { login, clearAuthError } from "../../redux/slices/authSlice";
import { resendVerificationApi } from "../../services/api";
import Button from "../common/Button";

export default function LoginForm() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0); // seconds until "Resend" works again
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error } = useSelector((state) => state.auth);

  // the server says "Please verify your email first..." for accounts that have not clicked the link
  const needsVerification = Boolean(error) && /verify your email/i.test(error);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearAuthError());
    const result = await dispatch(login(formData));
    if (login.fulfilled.match(result)) {
      // admins land on the admin panel, sellers on the seller panel, buyers on the page they came from
      const role = result.payload.role;
      navigate(role === "buyer" ? location.state?.from || "/" : roleHome[role], { replace: true });
    }
  };

  const resend = async () => {
    setResending(true);
    try {
      const { data } = await resendVerificationApi(formData.email);
      toast.success(data.message);
      setCooldown(60);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not send the email");
    } finally {
      setResending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Email</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          className="input"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Password</label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          required
          className="input"
        />
      </div>

      {needsVerification ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-center">
          <p className="text-sm font-semibold text-amber-800">📧 Please verify your email first</p>
          <p className="mt-1 text-xs text-amber-700">
            We sent a link to <b className="break-all">{formData.email}</b> when you registered. Click it to verify
            and log in. Check Spam too.
          </p>
          <button
            type="button"
            onClick={resend}
            disabled={resending || cooldown > 0}
            className="mt-3 rounded-full bg-primary px-5 py-1.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
          >
            {resending ? "Sending..." : cooldown > 0 ? `Resend link in ${cooldown}s` : "Resend verification link"}
          </button>
        </div>
      ) : (
        error && <p className="text-sm text-red-600">{error}</p>
      )}

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Logging in..." : "Login"}
      </Button>
    </form>
  );
}