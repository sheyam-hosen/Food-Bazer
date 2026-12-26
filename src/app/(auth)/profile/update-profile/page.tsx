
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import { ProgressBar } from "@heroui/react/progress-bar";
import { Label } from "@heroui/react/label";
import toast from "react-hot-toast";

export default function UpdateProfile() {
  const router = useRouter();
  const { data, isPending } = useSession();
  const user = data?.user;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
    }
  }, [user]);

  // Update Name
  const handleUpdateProfile = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim()) {
      alert("Please enter your name");
      return;
    }

    try {
      setLoading(true);

      const { error } = await authClient.updateUser({
        name: name.trim(),
      });

      if (error) {
        toast.error(error.message || "Profile update failed");
        return;
      }

      toast.success("Profile updated successfully");
      router.push("/profile");
    } catch (error) {
      console.error(error);
      toast.error("Profile update failed");
    } finally {
      setLoading(false);
    }
  };

  // Update Email
  const handleUpdateEmail = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim()) {
      alert("Please enter your email");
      return;
    }

    if (email === user?.email) {
      alert("আপনি নতুন Email লিখুন");
      return;
    }

    try {
      setEmailLoading(true);

      const { error } = await authClient.changeEmail({
        newEmail: email.trim(),
        callbackURL: "/profile",
      });

      if (error) {
        toast.error(error.message || "Email update failed");
        return;
      }

      toast.success(
        "Email change request submitted. Check your email for verification."
      );
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong!");
    } finally {
      setEmailLoading(false);
    }
  };

  // Change Password
  const handleChangePassword = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      alert("Please fill in all password fields");
      return;
    }

    if (newPassword.length < 8) {
      alert("Password must be at least 8 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      alert("New password and confirm password do not match");
      return;
    }

    try {
      setPasswordLoading(true);

      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });

      if (error) {
        toast.error(error.message || "Password change failed");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      toast.success("Password changed successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong!");
    } finally {
      setPasswordLoading(false);
    }
  };

  if (isPending) {
    return (
      <ProgressBar aria-label="Loading" className="w-64" value={100}>
        <Label>Loading</Label>
        <ProgressBar.Output />
        <ProgressBar.Track>
          <ProgressBar.Fill />
        </ProgressBar.Track>
      </ProgressBar>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="rounded-xl bg-white p-8 text-center shadow">
          <h2 className="text-xl font-bold text-red-600">
            Please Login
          </h2>
          <p className="mt-2 text-gray-500">
            Update your profile after logging in.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f1f5f1] px-4 py-8">
      <div className="mx-auto max-w-2xl">

        {/* Heading */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-green-800">
            Update Profile
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your account information and security.
          </p>
        </div>

        {/* Profile Information */}
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-bold text-gray-800">
            Personal Information
          </h2>

          <div className="mb-5 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl">
              👤
            </div>

            <div>
              <h3 className="font-bold text-gray-800">
                {user.name || "User"}
              </h3>
              <p className="text-sm text-gray-500">
                {user.email}
              </p>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile}>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Full Name
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="mb-5 h-12 w-full rounded-lg border border-gray-300 px-4 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800 disabled:opacity-50"
            >
              {loading ? "Updating..." : "Update Name"}
            </button>
          </form>
        </div>

        {/* Email Section */}
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-lg font-bold text-gray-800">
            Change Email
          </h2>

          <p className="mb-5 text-sm text-gray-500">
            Change your account email address.
          </p>

          <form onSubmit={handleUpdateEmail}>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              New Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter new email"
              className="mb-5 h-12 w-full rounded-lg border border-gray-300 px-4 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
              required
            />

            <button
              type="submit"
              disabled={emailLoading}
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              {emailLoading ? "Updating..." : "Update Email"}
            </button>
          </form>
        </div>

        {/* Password Section */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-lg font-bold text-gray-800">
            Change Password
          </h2>

          <p className="mb-5 text-sm text-gray-500">
            Update your password to keep your account secure.
          </p>

          <form onSubmit={handleChangePassword}>
            <div className="mb-4">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Current Password
              </label>

              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                autoComplete="current-password"
                className="h-12 w-full rounded-lg border border-gray-300 px-4 outline-none focus:border-green-600"
                required
              />
            </div>

            <div className="mb-4">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                New Password
              </label>

              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                autoComplete="new-password"
                className="h-12 w-full rounded-lg border border-gray-300 px-4 outline-none focus:border-green-600"
                required
              />
            </div>

            <div className="mb-5">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Confirm New Password
              </label>

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                autoComplete="new-password"
                className="h-12 w-full rounded-lg border border-gray-300 px-4 outline-none focus:border-green-600"
                required
              />
            </div>

            <button
              type="submit"
              disabled={passwordLoading}
              className="w-full rounded-lg bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800 disabled:opacity-50"
            >
              {passwordLoading
                ? "Changing Password..."
                : "Change Password"}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
