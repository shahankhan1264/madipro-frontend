import { Link } from "react-router-dom";
import LoginForm from "../components/auth/LoginForm";
import GoogleAuthButton from "../components/auth/GoogleAuthButton";

export default function Login() {
  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-primary-soft px-4 py-8 sm:py-12">
      <div className="w-full max-w-md rounded-2xl border border-sky-100 bg-white p-5 shadow-sm sm:p-8">
        <h1 className="mb-1 text-center text-xl font-bold text-gray-800 sm:text-2xl">
          Login to Madipro
        </h1>
        <p className="mb-6 text-center text-sm text-gray-500">Welcome back! Please enter your details.</p>

        <LoginForm />

        <div className="mt-3 text-center">
          <Link to="/forgot-password" className="text-sm font-medium text-primary hover:underline">
            Forgot password?
          </Link>
        </div>

        <GoogleAuthButton />

        <p className="mt-5 text-center text-sm text-gray-600">
          Don't have an account?{" "}
          <Link to="/register" className="font-medium text-primary hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}