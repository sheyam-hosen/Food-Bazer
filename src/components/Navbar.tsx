"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import Avatar from "@/components/Avatar";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const router = useRouter();
  const { data, isPending } = useSession();
  const user = data?.user;

  const today = new Date().toLocaleDateString("bn-BD", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const closeMenus = () => {
    setMenuOpen(false);
    setDropdownOpen(false);
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      const result = await signOut();

      if (result.error) {
        alert("Logout করা যায়নি। আবার চেষ্টা করুন।");
        return;
      }

      closeMenus();
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout Error:", error);
      alert("Logout করতে সমস্যা হয়েছে।");
    } finally {
      setLoggingOut(false);
    }
  };

  const itemClass =
    "block w-full px-4 py-3 text-left text-sm font-semibold text-gray-700 hover:bg-green-50";

  const accountLinks = (
    <>
      <Link href="/profile" onClick={closeMenus} className={itemClass}>
        👤 Profile
      </Link>
      <Link href="/profile/update-profile" onClick={closeMenus} className={itemClass}>
        ✏️ Update Profile
      </Link>
      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        className={`${itemClass} !text-red-600 disabled:opacity-50`}
      >
        🚪 {loggingOut ? "Logout হচ্ছে..." : "Logout"}
      </button>
    </>
  );

  const authButtons = (
    <div className="flex justify-center gap-3">
      <Link
        href="/signin"
        onClick={closeMenus}
        className="rounded-lg border border-green-700 px-4 py-2 text-sm font-bold text-green-700 hover:bg-green-50"
      >
        লগইন
      </Link>
      <Link
        href="/signup"
        onClick={closeMenus}
        className="rounded-lg bg-green-700 px-4 py-2 text-sm font-bold text-white hover:bg-green-800"
      >
        রেজিস্টার
      </Link>
    </div>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/95 shadow-sm backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-700 text-2xl">
            🛒
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-green-800 sm:text-2xl">বাজার দর</h1>
            <p className="text-[10px] text-gray-500" suppressHydrationWarning>
              {today}
            </p>
          </div>
        </Link>

        <div className="hidden sm:block">
          {isPending ? (
            <span className="text-sm text-gray-400">Loading...</span>
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                aria-label="User menu"
                aria-expanded={dropdownOpen}
                className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 hover:bg-gray-50"
              >
                <Avatar user={user} />
                <span className="max-w-32 truncate text-sm font-semibold text-gray-700">
                  {user.name || user.email}
                </span>
                <span className="text-gray-500">▾</span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white py-2 shadow-xl">
                  {accountLinks}
                </div>
              )}
            </div>
          ) : (
            authButtons
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-2xl text-gray-700 sm:hidden"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </nav>

      {menuOpen && (
        <div className="border-t border-gray-100 bg-white px-4 py-4 sm:hidden">
          {isPending ? (
            <p className="text-center text-sm text-gray-400">Loading...</p>
          ) : user ? (
            <>
              <p className="truncate px-4 pb-2 font-bold text-green-800">
                {user.name || user.email}
              </p>
              {accountLinks}
            </>
          ) : (
            authButtons
          )}
        </div>
      )}
    </header>
  );
}