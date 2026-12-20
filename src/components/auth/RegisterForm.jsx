import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { registerUser, resendVerificationApi } from "../../services/api";
import Button from "../common/Button";

export default function RegisterForm() {
  const [formData, setFormData] = useState({ name: "", email: "", password: "", phone: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [sentTo, setSentTo] = useState(""); // filled after a successful sign-up
  const [mailFailed, setMailFailed] = useState(false);
  const [cooldown, setCooldown] = useState(0); // seconds until "Resend" works again
  const [resending, setResending] = useState(false);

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
    setError("");
    setLoading(true);
    try {
      const { data } = await registerUser(formData);
      setSentTo(data.email || formData.email);
      setMailFailed(/could not send/i.test(data.message || ""));
      setCooldown(60);
    } catch (err) {
      setError(err.response?.data?.message || "Could not create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setResending(true);
    try {
      const { data } = await resendVerificationApi(sentTo);
      toast.success(data.message);
      setMailFailed(false);
      setCooldown(60);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not send the email");
    } finally {
      setResending(false);
    }
  };

  // after sign-up: tell the user to check their email
  if (sentTo) {
    return (
      <div className="text-center">
        <p className="text-5xl">📧</p>
        <h2 className="mt-3 text-lg font-bold text-gray-800">
          {mailFailed ? "Account created" : "Check your email"}
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          {mailFailed ? (
            <>We could not send the email to </>
          ) : (
            <>We sent a verification link to </>
          )}
          <b className="break-all text-gray-700">{sentTo}</b>.
          {!mailFailed && " Click the link in the email to verify your account and log in."}
        </p>
        <p className="mt-2 text-xs text-gray-400">Cannot see it? Check your Spam or Promotions folder.</p>

        <Button onClick={resend} disabled={resending || cooldown > 0} className="mt-5 w-full">
          {resending ? "Sending..." : cooldown > 0 ? `Resend link in ${cooldown}s` : "Resend link"}
        </Button>
        <button
          type="button"
          onClick={() => {
            setSentTo("");
            setFormData({ name: "", email: "", password: "", phone: "" });
          }}
          className="mt-3 text-sm font-medium text-primary hover:underline"
        >
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Full Name</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          className="input"
        />
      </div>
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
        <label className="mb-1 block text-sm font-medium text-gray-700">Phone (optional)</label>
        <input
          type="tel"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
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
          minLength={8}
          className="input"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Creating account..." : "Register"}
      </Button>
    </form>
  );
}
