
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";

import { ArrowLeft } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { Check } from "@gravity-ui/icons";
import toast from "react-hot-toast";

import {
  Button,
  FieldError,
  Form,
  Input,
  Label,
  TextField,
} from "@heroui/react";

import { signUp, signIn } from "@/lib/auth-client";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm";

export default function SignUpPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Email Signup
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading || googleLoading) return;

    const formData = new FormData(e.currentTarget);

    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const confirm = String(formData.get("confirm") ?? "");

    if (!name || !email || !password || !confirm) {
      toast.error("সব তথ্য পূরণ করুন");
      return;
    }

    if (password !== confirm) {
      toast.error("দুটি পাসওয়ার্ড মিলছে না");
      return;
    }

    try {
      setLoading(true);

      const { error } = await signUp.email({
        name,
        email,
        password,
        callbackURL: "/profile",
      });

      if (error) {
        toast.error(error.message || "অ্যাকাউন্ট তৈরি করা যায়নি");
        return;
      }

      toast.success("অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!");

      router.push("/profile");
      router.refresh();
    } catch (error) {
      console.error("Signup Error:", error);
      toast.error("Signup করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  // Google Signup
  const handleGoogleSignIn = async () => {
    if (googleLoading || loading) return;

    try {
      setGoogleLoading(true);

      const { error } = await signIn.social({
        provider: "google",
        callbackURL: "/profile",
        errorCallbackURL: "/signup",
      });

      if (error) {
        toast.error(error.message || "Google Sign In ব্যর্থ হয়েছে");
        setGoogleLoading(false);
      }
    } catch (error) {
      console.error("Google Sign In Error:", error);
      toast.error("Google দিয়ে Signup করতে সমস্যা হয়েছে");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0f5f0]">
      <main className="mx-auto flex max-w-md flex-col items-center px-4 py-10">
        <h1 className="text-2xl font-bold text-gray-900">
          অ্যাকাউন্ট তৈরি করুন
        </h1>

        <p className="mt-1 text-center text-sm text-gray-500">
          বিনা খরচে সাইন আপ করে সব বিস্তারিত দাম দেখুন।
        </p>

        <Form
          onSubmit={handleSubmit}
          className="mt-8 w-full space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <TextField isRequired name="name">
            <Label>নাম</Label>
            <Input
              placeholder="যেমন: রহিম উদ্দিন"
              className={inputClass}
            />
            <FieldError />
          </TextField>

          <TextField
            isRequired
            name="email"
            type="email"
            validate={(value) =>
              /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)
                ? null
                : "সঠিক ইমেইল ঠিকানা লিখুন"
            }
          >
            <Label>ইমেইল</Label>
            <Input
              placeholder="you@example.com"
              className={inputClass}
            />
            <FieldError />
          </TextField>

          <TextField
            isRequired
            name="password"
            type="password"
            minLength={8}
            validate={(value) =>
              value.length < 8
                ? "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে"
                : null
            }
          >
            <Label>পাসওয়ার্ড</Label>
            <Input
              placeholder="কমপক্ষে ৮ অক্ষর"
              className={inputClass}
            />
            <FieldError />
          </TextField>

          <TextField
            isRequired
            name="confirm"
            type="password"
            minLength={8}
          >
            <Label>পাসওয়ার্ড নিশ্চিত করুন</Label>
            <Input
              placeholder="আবার লিখুন"
              className={inputClass}
            />
            <FieldError />
          </TextField>

          <Button
            type="submit"
            isDisabled={loading || googleLoading}
            className="w-full rounded-lg bg-green-700 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-green-800"
          >
            <Check />
            {loading
              ? "অ্যাকাউন্ট তৈরি হচ্ছে..."
              : "অ্যাকাউন্ট তৈরি করুন"}
          </Button>

          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="h-px flex-1 bg-gray-200" />
            অথবা
            <span className="h-px flex-1 bg-gray-200" />
          </div>

          <Button
            type="button"
            variant="secondary"
            isDisabled={loading || googleLoading}
            onPress={handleGoogleSignIn}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white py-2 text-xs font-medium text-gray-800 hover:bg-gray-50"
          >
            <FcGoogle size={18} />
            {googleLoading
              ? "Google দিয়ে সংযোগ হচ্ছে..."
              : "Google দিয়ে চালিয়ে যান"}
          </Button>

          <p className="text-center text-sm text-gray-600">
            অ্যাকাউন্ট আছে?{" "}
            <Link
              href="/signin"
              className="font-medium text-green-700 hover:underline"
            >
              সাইন ইন করুন
            </Link>
          </p>
        </Form>

        <Link
          href="/"
          className="mt-8 flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft size={14} />
          হোম পেজে ফিরে যান
        </Link>
      </main>
    </div>
  );
}
