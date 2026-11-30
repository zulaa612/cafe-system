"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { CoffeeBackground } from "@/components/ui/CoffeeBackground";

export default function OnboardingPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn, user } = useUser();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [className, setClassName] = useState("");
  const [roomNumber, setRoomNumber] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setError("");

    const trimmedName = name.trim();
    const trimmedClassName = className.trim();
    const trimmedRoomNumber = roomNumber.trim();

    const normalizedPhone = `+976${phone}`;

    // Validate name
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      setError("Please enter your name correctly.");
      return;
    }

    // Validate phone
    if (!/^\+976\d{8}$/.test(normalizedPhone)) {
      setError("The phone number must be 8 digits.");
      return;
    }

    // Validate class
    if (
      trimmedClassName.length < 1 ||
      trimmedClassName.length > 50
    ) {
      setError("Please enter a valid class.");
      return;
    }

    // Validate room number
    if (
      trimmedRoomNumber.length < 1 ||
      trimmedRoomNumber.length > 20
    ) {
      setError("Please enter a valid room number.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
          phone: normalizedPhone,
          className: trimmedClassName,
          roomNumber: trimmedRoomNumber,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.error === "string"
            ? data.error
            : "Error saving your information."
        );
      }

      // Redirect based on server response
      router.replace(
        typeof data.redirectTo === "string" &&
          data.redirectTo.startsWith("/") &&
          !data.redirectTo.startsWith("//")
          ? data.redirectTo
          : "/auth/redirect"
      );

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // Loading Clerk
  if (!isLoaded) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#351200] text-amber-100">
        <CoffeeBackground />

        <p className="relative z-10">Loading...</p>
      </main>
    );
  }

  // Not signed in
  if (!isSignedIn) {
    return (
      <main className="relative flex min-h-screen flex-col items-center justify-center gap-4 overflow-hidden bg-linear-to-br from-[#351200] via-[#c57a4f] to-[#2b1101] p-5 text-white">
        <CoffeeBackground />

        <div className="relative z-10 text-center">
          <p>Please sign in to your account first.</p>

          <Link
            href="/"
            className="mt-4 inline-block text-amber-300 underline"
          >
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-[#351200] via-[#c57a4f] to-[#2b1101] p-5">
      <CoffeeBackground />

      {/* Onboarding Card */}
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 p-8 text-center shadow-2xl backdrop-blur-md md:p-10">

        {/* Logo */}
        <div className="mb-5 flex flex-col items-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-amber-300/30 bg-amber-500/10 text-2xl">
            ☕
          </div>

          <p className="animate-fade-up delay-100 font-sans text-xs uppercase tracking-[0.5em] text-amber-200/80 md:text-sm">
            Welcome to
          </p>

          <h1 className="animate-fade-up delay-200 mt-3 bg-linear-to-bl from-white to-[#eed70a] bg-clip-text font-sans text-5xl font-bold leading-tight text-transparent md:text-6xl">
            Pinecone Coffee House
          </h1>
        </div>

        <div className="mx-auto my-6 h-px w-24 bg-linear-to-r from-transparent via-amber-400 to-transparent" />

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Name */}
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-[#F5E4CA]"
            >
              Your Name
            </label>

            <input
              id="name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={user?.firstName ?? "Enter your name"}
              className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
            />
          </div>

          {/* Phone */}
          <div>
            <label
              htmlFor="phone"
              className="mb-2 block text-sm font-medium text-[#F5E4CA]"
            >
              Phone Number
            </label>

            <div className="flex overflow-hidden rounded-xl border border-white/20 bg-white/10 focus-within:border-amber-300">
              <span className="flex items-center border-r border-white/20 px-4 text-amber-200">
                +976
              </span>

              <input
                id="phone"
                type="tel"
                required
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={8}
                value={phone}
                onChange={(e) =>
                  setPhone(
                    e.target.value.replace(/\D/g, "").slice(0, 8)
                  )
                }
                placeholder="99115533"
                className="w-full bg-transparent px-4 py-3 text-white placeholder:text-white/40 focus:outline-none"
              />
            </div>
          </div>

          {/* Class */}
          <div>
            <label
              htmlFor="className"
              className="mb-2 block text-sm font-medium text-[#F5E4CA]"
            >
              Class
            </label>

            <input
              id="className"
              type="text"
              required
              maxLength={50}
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="Example: 10A"
              className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
            />
          </div>

          {/* Room Number */}
          <div>
            <label
              htmlFor="roomNumber"
              className="mb-2 block text-sm font-medium text-[#F5E4CA]"
            >
              Room Number
            </label>

            <input
              id="roomNumber"
              type="text"
              required
              maxLength={20}
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              placeholder="Example: 305"
              className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
            />
          </div>

          {/* Error */}
          {error && (
            <p role="alert" className="text-sm text-red-300">
              {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-linear-to-r from-[#a55f09] py-4 font-medium text-white shadow-lg shadow-amber-950/50 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Saving..." : "Continue"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-white/40">
          Your coffee journey starts here.
        </p>
      </div>
    </main>
  );
}
