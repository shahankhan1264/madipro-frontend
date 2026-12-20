import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { verifyEmailApi, resendVerificationApi } from "../services/api";
import { fetchProfile } from "../redux/slices/authSlice";
import Button from "../components/common/Button";
import Field from "../components/common/Field";

export default function VerifyEmail() {
  const { token } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const started = useRef(false);

  const [status, setStatus] = useState("loading"); // loading | success | error
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    // React StrictMode runs effects twice in development, but a link can be used only once
    if (started.current) return;
    started.current = true;

    verifyEmailApi(token)
      .then(async () => {
        setStatus("success");
        await dispatch(fetchProfile()); // the server has logged us in; load the user into the app
        setTimeout(() => navigate("/", { replace: true }), 1800);
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err.response?.data?.message || "Could not verify your email");
      });
  }, [token, dispatch, navigate]);

  const resend = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await resendVerificationApi(email);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not send the email");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="page flex min-h-[70vh] items-center justify-center">
      <div className="card w-full max-w-md p-6 text-center sm:p-8">
        {status === "loading" && (
          <>
            <span className="mx-auto block h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <h1 className="mt-4 text-xl font-bold text-gray-800">Verifying your email…</h1>
          </>
        )}

        {status === "success" && (
          <>
            <p className="text-5xl">✅</p>
            <h1 className="mt-3 text-xl font-bold text-gray-800">Email verified!</h1>
            <p className="mt-1 text-sm text-gray-500">You are logged in. Taking you to Madipro…</p>
          </>
        )}

        {status === "error" && (
          <>
            <p className="text-5xl">⚠️</p>
            <h1 className="mt-3 text-xl font-bold text-gray-800">Verification failed</h1>
            <p className="mt-1 text-sm text-red-600">{message}</p>

            <form onSubmit={resend} className="mt-5 space-y-3 text-left">
              <p className="text-center text-sm text-gray-500">Enter your email and we will send a new link.</p>
              <Field label="Email">
                <input
                  className="input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </Field>
              <Button type="submit" disabled={sending} className="w-full">
                {sending ? "Sending..." : "Send a new link"}
              </Button>
            </form>

            <Link to="/login" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
              Back to login
            </Link>
          </>
        )}
      </div>
    </div>
  );
}