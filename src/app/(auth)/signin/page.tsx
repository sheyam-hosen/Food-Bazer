
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FcGoogle } from "react-icons/fc";
import { signIn } from "@/lib/auth-client";

export default function SignInPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  // Email and Password Login
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const result = await signIn.email({
        email,
        password,
        callbackURL: "/",
      });

      if (result.error) {
        setError(
          result.error.message || "ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।"
        );
        return;
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      console.error("Login Error:", err);
      setError("লগইন করা যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  // Google Login with Better Auth
  const handleGoogle = async () => {
    setError("");
    setGoogleLoading(true);

    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: "/profile",
        errorCallbackURL: "/signin",
      });

      if (error) {
        setError(
          error.message || "Google Sign In ব্যর্থ হয়েছে।"
        );
      }
    } catch (err) {
      console.error("Google Login Error:", err);
      setError(
        "Google দিয়ে লগইন করা যায়নি। আবার চেষ্টা করুন।"
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-green-600 focus:bg-white focus:ring-2 focus:ring-green-100";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f1f6f1] px-4 py-10">
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="mb-7 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-700 text-3xl text-white shadow-lg">
            🛒
          </div>

          <h1 className="mt-5 text-3xl font-extrabold text-green-900">
            আবার স্বাগতম
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            আপনার অ্যাকাউন্টে লগইন করে বাজারদর দেখুন।
          </p>
        </div>

        {/* Sign In Form */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-lg sm:p-8">

          <h2 className="mb-6 text-xl font-extrabold text-gray-800">
            সাইন ইন করুন
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                ইমেইল <span className="text-red-500">*</span>
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className={inputClass}
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                পাসওয়ার্ড <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="আপনার পাসওয়ার্ড লিখুন"
                  autoComplete="current-password"
                  required
                  className={`${inputClass} pr-16`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-green-700 hover:text-green-900"
                >
                  {showPassword ? "লুকান" : "দেখুন"}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full rounded-xl bg-green-700 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "লগইন হচ্ছে..." : "লগইন করুন →"}
            </button>
          </form>

          {/* OR Divider */}
          <div className="my-4 flex items-center gap-3 text-xs text-gray-400">
            <span className="h-px flex-1 bg-gray-200" />
            অথবা
            <span className="h-px flex-1 bg-gray-200" />
          </div>

          {/* Google Login Button */}
          <button
            type="button"
            onClick={handleGoogle}
            disabled={loading || googleLoading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white py-3 text-sm font-semibold text-gray-800 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FcGoogle size={20} />

            {googleLoading
              ? "Google দিয়ে লগইন হচ্ছে..."
              : "Google দিয়ে চালিয়ে যান"}
          </button>

          {/* Sign Up Link */}
          <div className="mt-6 border-t border-gray-100 pt-5 text-center">
            <p className="text-sm text-gray-500">
              এখনো অ্যাকাউন্ট নেই?

              <Link
                href="/signup"
                className="ml-1 font-bold text-green-700 hover:text-green-900"
              >
                রেজিস্টার করুন
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} বাজার দর। সর্বস্বত্ব সংরক্ষিত।
        </p>

      </div>
    </main>
  );
}
