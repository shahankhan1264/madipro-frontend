import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { forgotPasswordApi } from "../services/api";
import Button from "../components/common/Button";
import Field from "../components/common/Field";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await forgotPasswordApi(email);
      setSent(true);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page flex min-h-[70vh] items-center justify-center">
      <div className="card w-full max-w-md p-6 sm:p-8">
        {sent ? (
          <div className="text-center">
            <p className="text-5xl">📧</p>
            <h1 className="mt-3 text-xl font-bold text-gray-800">Check your email</h1>
            <p className="mt-2 text-sm text-gray-500">
              If an account exists for <b>{email}</b>, we have sent a link to reset your password. The link works for
              15 minutes.
            </p>
            <Link to="/login" className="mt-5 inline-block font-semibold text-primary hover:underline">
              Back to login
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="text-center">
              <p className="text-4xl">🔑</p>
              <h1 className="mt-2 text-xl font-bold text-gray-800">Forgot password?</h1>
              <p className="mt-1 text-sm text-gray-500">Enter your email and we will send you a reset link.</p>
            </div>

            <Field label="Email">
              <input
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoFocus
              />
            </Field>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Sending..." : "Send reset link"}
            </Button>
            <p className="text-center text-sm text-gray-500">
              Remembered it?{" "}
              <Link to="/login" className="font-semibold text-primary hover:underline">
                Log in
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}