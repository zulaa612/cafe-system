"use client";

import { useState } from "react";

type Props = {
    orderId: string;
    onCancelled: () => void;
};

export default function CancelOrderButton({
    orderId,
    onCancelled,
}: Props) {
    const [cancelling, setCancelling] = useState(false);
    const [error, setError] = useState("");

    async function handleCancel() {
        if (cancelling) return;

        const confirmed = window.confirm(
            "Are you sure you want to cancel this order?",
        );

        if (!confirmed) return;

        setCancelling(true);
        setError("");

        try {
            const res = await fetch(`/api/orders/${orderId}/cancel`, {
                method: "POST",
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error ?? "Failed to cancel order");
            }

            onCancelled();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Cancellation failed",
            );
        } finally {
            setCancelling(false);
        }
    }

    return (
        <div>
            <button
                type="button"
                onClick={handleCancel}
                disabled={cancelling}
                className="relative z-10 w-full rounded-2xl border backdrop-blur-md md:p-10 border-white/40 p-5 shadow-2xl text-center hover:bg-red-50 disabled:opacity-50"
            >
                {cancelling ? "Cancelling..." : "Cancel Order"}
            </button>

            {error && (
                <p role="alert" className="mt-2 text-sm text-red-600">
                    {error}
                </p>
            )}
        </div>
    );
}