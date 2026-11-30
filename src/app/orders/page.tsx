"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import ClientUserButton from "@/components/ui/client-user-button";
import PayNowButton from "@/components/cart/pay-now-button";
import CancelOrderButton from "@/components/order/cancal-order-button";
import { CoffeeBackground } from "@/components/ui/CoffeeBackground";

type PaymentStatus =
    | "unpaid"
    | "pending"
    | "paid"
    | "failed"
    | "refunded";

type OrderStatus =
    | "pending"
    | "preparing"
    | "ready"
    | "completed"
    | "cancelled";

type Order = {
    id: string;
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    totalAmount: number;
    subtotalAmount: number | null;
    discountAmount: number;
    discountId: string | null;
    wireIntentId: string | null;
    createdAt: string;
};

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchOrders() {
            try {
                const res = await fetch("/api/orders", {
                    cache: "no-store",
                    signal: controller.signal,
                });

                if (!res.ok) {
                    const data = await res.json().catch(() => null);

                    throw new Error(
                        data?.error ?? `Failed to load orders (${res.status})`,
                    );
                }

                const data: Order[] = await res.json();
                console.log("ORDERS RESPONSE:", data);
                console.log("ORDERS COUNT:", data.length);
                if (!controller.signal.aborted) {
                    setOrders(data);
                    setError("");
                }
            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Failed to load orders",
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        void fetchOrders();

        return () => controller.abort();
    }, [refreshKey]);

    function refreshOrders() {
        setLoading(true);
        setError("");
        setRefreshKey((prev) => prev + 1);
    }

    return (
        <main className="relative min-h-screen overflow-hidden bg-linear-to-br from-[#351200] via-[#c57a4f] to-[#2b1101] flex items-center justify-center p-5">
            <CoffeeBackground />
            <div className="mx-auto max-w-4xl relative">
                {/* Header */}
                <header className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold text-white">
                        My Orders
                    </h1>

                    <ClientUserButton />
                </header>

                <Link
                    href="/menu"
                    className="mt-4 inline-block text-sm text-[#ffffff]"
                >
                    ← Back to Menu
                </Link>

                {/* Loading */}
                {loading && (
                    <p className="mt-8">Loading orders...</p>
                )}

                {/* Error */}
                {error && (
                    <div className="mt-8 rounded-2xl bg-white p-6">
                        <p role="alert" className="text-red-600">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={refreshOrders}
                            className="mt-4 rounded-xl bg-[#6d4936] px-5 py-2 text-white"
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* Empty Orders */}
                {!loading && !error && orders.length === 0 && (
                    <div className="mt-8 rounded-2xl bg-white p-8 text-center">
                        <h2 className="text-xl font-semibold">
                            No orders found
                        </h2>

                        <p className="mt-2 text-sm text-gray-500">
                            Your orders will appear here after checkout.
                        </p>

                        <button
                            type="button"
                            onClick={refreshOrders}
                            className="mt-5 rounded-xl bg-white px-5 py-3 text-black"
                        >
                            Refresh Orders
                        </button>
                    </div>
                )}

                {/* Orders List */}
                {!loading && !error && orders.length > 0 && (
                    <div className="mt-8 space-y-4">
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={refreshOrders}
                                className="text-sm font-medium text-white hover:underline"
                            >
                                Refresh Orders
                            </button>
                        </div>

                        {orders.map((order) => {
                            const canCancel =
                                order.status === "pending" &&
                                order.paymentStatus === "unpaid" &&
                                order.wireIntentId === null;

                            const canPay =
                                order.status === "pending" &&
                                order.paymentStatus === "unpaid";

                            return (
                                <div
                                    key={order.id}
                                    className="relative z-10 w-full rounded-2xl border backdrop-blur-md md:p-10 border-white/40 p-5 shadow-2xl text-center"
                                >
                                    {/* Order Header */}
                                    <div className="flex justify-between gap-4">
                                        <h2 className="font-semibold text-white">
                                            Order #{order.id.slice(0, 8).toUpperCase()}
                                        </h2>

                                        <span className="capitalize text-white">
                                            {order.status}
                                        </span>
                                    </div>

                                    {/* Created Date */}
                                    <p className="mt-3 text-sm  text-white">
                                        {new Date(order.createdAt).toLocaleString(
                                            "mn-MN",
                                            { timeZone: "Asia/Ulaanbaatar" },
                                        )}
                                    </p>

                                    {/* Discount Details */}
                                    {order.discountAmount > 0 && (
                                        <div className="mt-4 space-y-2 text-sm">
                                            <div className="flex justify-between text-white">
                                                <span>Subtotal</span>
                                                <span>
                                                    {(
                                                        order.subtotalAmount ??
                                                        order.totalAmount + order.discountAmount
                                                    ).toLocaleString("mn-MN")}
                                                    ₮
                                                </span>
                                            </div>

                                            <div className="flex justify-between text-green-700">
                                                <span>Discount</span>
                                                <span>
                                                    −{order.discountAmount.toLocaleString("mn-MN")}₮
                                                </span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Total Amount */}
                                    <div className="mt-4 flex items-center justify-between">
                                        <span className="font-medium text-white">Total</span>

                                        <span className="text-xl font-bold">
                                            {order.totalAmount.toLocaleString("mn-MN")}₮
                                        </span>
                                    </div>

                                    {/* Payment Status */}
                                    <div className="mt-4">
                                        <span
                                            className={`inline-flex rounded-full px-3 py-1 text-sm capitalize ${order.paymentStatus === "paid"
                                                ? "bg-green-100 text-green-700"
                                                : order.paymentStatus === "failed"
                                                    ? "bg-red-100 text-red-700"
                                                    : "bg-amber-100 text-amber-700"
                                                }`}
                                        >
                                            {order.paymentStatus === "paid"
                                                ? "Paid"
                                                : order.paymentStatus === "pending"
                                                    ? "Payment Pending"
                                                    : order.paymentStatus}
                                        </span>
                                    </div>

                                    {/* Order Actions */}
                                    <div className="mt-5 flex flex-wrap items-center gap-3">
                                        {canPay && (
                                            <PayNowButton orderId={order.id} />
                                        )}

                                        {canCancel && (
                                            <CancelOrderButton
                                                orderId={order.id}
                                                onCancelled={refreshOrders}
                                            />
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </main>
    );
}
