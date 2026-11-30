
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CoffeeBackground } from "@/components/ui/CoffeeBackground";

export default function CompleteProfilePage() {
    const router = useRouter();

    const [className, setClassName] = useState("");
    const [roomNumber, setRoomNumber] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (loading) return;

        const trimmedClass = className.trim();
        const trimmedRoom = roomNumber.trim();

        if (
            !trimmedClass ||
            trimmedClass.length > 50 ||
            !trimmedRoom ||
            trimmedRoom.length > 20
        ) {
            setError("Please enter a valid class and room number.");
            return;
        }

        setError("");
        setLoading(true);

        try {
            const response = await fetch("/api/complete-profile", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    className: trimmedClass,
                    roomNumber: trimmedRoom,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error ?? "Failed to save profile.");
            }

            router.replace("/auth/redirect");
            router.refresh();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-[#351200] via-[#c57a4f] to-[#2b1101] p-5">
            <CoffeeBackground />

            <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 p-8 text-center shadow-2xl backdrop-blur-md md:p-10">
                <div className="mb-5 text-4xl">☕</div>

                <h1 className="bg-linear-to-bl from-white to-[#eed70a] bg-clip-text text-4xl font-bold text-transparent">
                    Complete Your Profile
                </h1>

                <p className="mt-4 text-sm text-amber-100/80">
                    Enter your class and room number to continue.
                </p>

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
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

                    {error && (
                        <p role="alert" className="text-sm text-red-300">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-full bg-linear-to-r from-[#a55f09] py-4 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? "Saving..." : "Continue"}
                    </button>
                </form>
            </div>
        </main>
    );
}
