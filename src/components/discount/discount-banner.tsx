"use client";

import { useEffect, useState } from "react";
import { Gift, Clock } from "lucide-react";

type Discount = {
    id: string;
    percentage: number;
    expiresAt: string;
};

export default function DiscountBanner() {
    const [discount, setDiscount] = useState<Discount | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadDiscount() {
            try {
                const res = await fetch("/api/discounts/active", {
                    cache: "no-store",
                });

                const contentType = res.headers.get("content-type") ?? "";
                const responseText = await res.text();

                console.log("Discount API Debug:", {
                    status: res.status,
                    url: res.url,
                    redirected: res.redirected,
                    contentType,
                    response: responseText.slice(0, 300),
                });

                if (!res.ok || !contentType.includes("application/json")) {
                    throw new Error(
                        `Discount API returned ${res.status} (${contentType})`,
                    );
                }

                const data = JSON.parse(responseText);

                console.log("Discount API:", res.status, data);

                if (!res.ok) {
                    throw new Error(data.error ?? "Failed to load discount");
                }

                setDiscount(data.discount);
            } catch (err) {
                setError(
                    err instanceof Error ? err.message : "Unknown error",
                );
            } finally {
                setLoading(false);
            }
        }

        void loadDiscount();
    }, []);

    if (loading) {
        return (
            <div className="rounded-xl bg-white/20 p-5 text-white">
                Loading discount...
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-xl bg-red-100 p-5 text-red-700">
                Discount error: {error}
            </div>
        );
    }

    if (!discount) {
        return (
            <div className="rounded-xl bg-yellow-100 p-5 text-yellow-800">
                No active discount found.
            </div>
        );
    }

    return (
        <div className="rounded-2xl border border-amber-300 bg-linear-to-r from-amber-100 to-orange-100 p-5 text-[#4b2819] shadow-sm">
            <div className="flex items-center gap-3">
                <Gift className="h-8 w-8 text-orange-600" />

                <div>
                    <h2 className="text-xl font-bold">
                        🎉 You have {discount.percentage}% OFF!
                    </h2>
                    <p className="mt-1 text-sm">
                        Enjoy your special Pinecone Coffee House reward.
                    </p>
                </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4" />
                <span>
                    Expires:{" "}
                    {new Date(discount.expiresAt).toLocaleString("mn-MN", {
                        timeZone: "Asia/Ulaanbaatar",
                    })}
                </span>
            </div>
        </div>
    );
}