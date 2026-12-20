import { useEffect, useRef, useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { googleLogin } from "../../redux/slices/authSlice";
import { roleHome } from "../layout/Navbar";

// text: "continue_with" | "signup_with" | "signin_with"
export default function GoogleAuthButton({ text = "continue_with" }) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const boxRef = useRef(null);
  const [width, setWidth] = useState(0);

  // Google's button needs a pixel width (200-400): match it to the card so it fits phones too
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => setWidth(Math.min(400, Math.max(200, Math.floor(el.offsetWidth))));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // no client id in .env -> hide the button instead of breaking the page
  if (!clientId) return null;

  const onSuccess = async (response) => {
    const result = await dispatch(googleLogin(response.credential));
    if (googleLogin.fulfilled.match(result)) {
      const role = result.payload.role;
      navigate(role === "buyer" ? location.state?.from || "/" : roleHome[role], { replace: true });
    } else {
      toast.error(result.payload);
    }
  };

  return (
    <div className="mt-5">
      <div className="mb-4 flex items-center gap-3 text-xs text-gray-400">
        <span className="h-px flex-1 bg-gray-200" />
        OR
        <span className="h-px flex-1 bg-gray-200" />
      </div>
      <div ref={boxRef} className="flex min-h-[44px] justify-center">
        {width > 0 && (
          <GoogleLogin
            onSuccess={onSuccess}
            onError={() => toast.error("Google sign-in was cancelled or failed")}
            width={width}
            text={text}
            shape="pill"
            theme="outline"
            size="large"
          />
        )}
      </div>
    </div>
  );
}
