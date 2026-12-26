
"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";

export default function ProfilePage() {
  const { data, isPending } = useSession();

  if (isPending) {
    return <div className="p-10 text-center">Loading...</div>;
  }

  const user = data?.user;

  if (!user) {
    return (
      <div className="p-10 text-center">
        <h1 className="text-2xl font-bold">আপনাকে Login করতে হবে</h1>
        <Link href="/signin" className="mt-4 inline-block text-green-700">
          Login করুন
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 shadow">
        <h1 className="mb-6 text-2xl font-bold text-green-800">
          My Profile
        </h1>

        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-500">Name</p>
            <p className="font-semibold">{user.name || "Not provided"}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Email</p>
            <p className="font-semibold">{user.email}</p>
          </div>
        </div>

        <Link
          href="/profile/update"
          className="mt-8 inline-block rounded-lg bg-green-700 px-5 py-3 font-bold text-white hover:bg-green-800"
        >
          Update Profile
        </Link>
      </div>
    </main>
  );
}
