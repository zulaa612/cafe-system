"use client";

import { useState } from "react";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { RefreshCw } from "lucide-react";
import { useOrders } from "./hooks/use-orders";
import OrderCard from "@/components/order/order-card";
import OrderStats from "@/components/order/order-stats";
import type { OrderStatus } from "./types/order";

type Filter = "all" | OrderStatus;

const filters: { label: string; value: Filter }[] = [
    { label: "All", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Preparing", value: "preparing" },
    { label: "Ready", value: "ready" },
    { label: "Completed", value: "completed" },
    { label: "Cancelled", value: "cancelled" },
];

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ulaanbaatar",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
});

export default function OrdersManager() {
    const {
        orders,
        loading,
        busyId,
        error,
        loadOrders,
        updateStatus,
    } = useOrders();

    const [filter, setFilter] = useState<Filter>("all");

    const today = dateFormatter.format(new Date());

    const todayOrders = orders.filter(
        (order) =>
            dateFormatter.format(new Date(order.createdAt)) === today,
    );

    const filteredOrders = todayOrders.filter(
        (order) => filter === "all" || order.status === filter,
    );

    return (
        <div className="w-full space-y-8 text-white">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold tracking-widest text-white/80">
                        PINECONE COFFEE HOUSE / ADMIN
                    </p>

                    <h1 className="mt-2 text-3xl font-bold">
                        Orders
                    </h1>

                    <p className="mt-2 text-sm text-white/80">
                        Manage customer orders
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/products"
                        className="rounded-xl bg-[#6d4936] px-5 py-3 text-white hover:bg-[#351200]"
                    >
                        Products
                    </Link>

                    <UserButton />
                </div>
            </header>

            <OrderStats orders={todayOrders} />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                    {filters.map((item) => (
                        <button
                            key={item.value}
                            onClick={() => setFilter(item.value)}
                            className={`rounded-full px-4 py-2 text-sm font-medium transition ${filter === item.value
                                ? "bg-[#6d4936] text-white"
                                : "border border-[#e9ded4] bg-white text-[#6d4936]"
                                }`}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                <button
                    onClick={() => void loadOrders()}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-xl border border-[#e9ded4] bg-white px-4 py-2 text-sm text-[#6d4936] disabled:opacity-50"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {error && (
                <p
                    role="alert"
                    className="rounded-xl bg-red-50 p-4 text-sm text-red-600"
                >
                    {error}
                </p>
            )}

            {loading ? (
                <div className="grid gap-4 md:grid-cols-2">
                    {[1, 2, 3, 4].map((item) => (
                        <div
                            key={item}
                            className="h-64 animate-pulse rounded-2xl bg-white/20"
                        />
                    ))}
                </div>
            ) : filteredOrders.length === 0 ? (
                <div className="relative z-10 w-full rounded-2xl border backdrop-blur-md md:p-10 border-white/40 p-5 shadow-2xl text-center">
                    <p className="text-4xl">☕</p>
                    <h2 className="mt-4 text-xl font-semibold">
                        No orders found
                    </h2>
                    <p className="mt-2 text-sm text-white">
                        No orders for the selected status today.
                    </p>
                </div>
            ) : (
                <section className="grid items-start gap-5 md:grid-cols-2">
                    {filteredOrders.map((order) => (
                        <OrderCard
                            key={order.id}
                            order={order}
                            busy={busyId === order.id}
                            onUpdate={updateStatus}
                        />
                    ))}
                </section>
            )}
        </div>
    );
}