import { Link } from "react-router-dom";
import RegisterForm from "../components/auth/RegisterForm";
import GoogleAuthButton from "../components/auth/GoogleAuthButton";
 

export default function Register() {
  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-primary-soft px-4 py-8 sm:py-12">
      <div className="w-full max-w-md rounded-2xl border border-sky-100 bg-white p-5 shadow-sm sm:p-8">
        <h1 className="mb-1 text-center text-xl font-bold text-gray-800 sm:text-2xl">
          Create your Madipro account
        </h1>
        <p className="mb-6 text-center text-sm text-gray-500">Sign up to order medicines and scan products with AI.</p>

        <RegisterForm />
        <GoogleAuthButton text="signup_with" />

        <p className="mt-5 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}
