
"use client";

import Link from "next/link";
import ClientUserButton from "@/components/ui/client-user-button";
import { useCart } from "@/components/cart/cart-provider";
import CartItemCard from "@/components/cart/cart-item-card";
import { CoffeeBackground } from "@/components/ui/CoffeeBackground";
import { useActiveDiscount } from "./use-active-discount";

type Props = {
    placing: boolean;
    error: string;
    onCheckout: () => void;
};

export default function CartContent({
    placing,
    error,
    onCheckout,
}: Props) {
    const { items, total, ready } = useCart();
    const { discount, loading: discountLoading } = useActiveDiscount();

    const percentage =
        discount && [5, 10].includes(discount.percentage)
            ? discount.percentage
            : 0;

    const discountAmount = Math.floor((total * percentage) / 100);
    const finalTotal = total - discountAmount;

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-[#351200] via-[#c57a4f] to-[#2b1101] p-5">
            <CoffeeBackground />

            <div className="relative mx-auto w-full max-w-5xl">
                <header className="flex flex-col items-center justify-between">
                    <Link
                        href="/menu"
                        className="text-sm uppercase tracking-[0.5em] text-amber-200/80"
                    >
                        ← Back to Menu
                    </Link>

                    <h1 className="mt-3 bg-linear-to-bl from-white to-[#eed70a] bg-clip-text text-6xl font-bold text-transparent">
                        Your Cart
                    </h1>

                    <div className="mt-5 flex items-center gap-3 text-amber-200">
                        <span>My Account</span>
                        <ClientUserButton />
                    </div>
                </header>

                {!ready ? (
                    <p className="mt-10 text-center text-white">Loading...</p>
                ) : items.length === 0 ? (
                    <div className="mt-10 rounded-2xl bg-white p-12 text-center text-[#3b2922]">
                        <p className="text-5xl">🛒</p>

                        <h2 className="mt-4 text-xl font-semibold">
                            Your cart is empty
                        </h2>

                        <Link href="/menu" className="mt-4 inline-block text-[#6d4936]">
                            Browse Menu
                        </Link>
                    </div>
                ) : (
                    <div className="mt-8 grid gap-8 lg:grid-cols-3">
                        {/* Cart Items */}
                        <section className="space-y-4 lg:col-span-2">
                            {items.map((item) => (
                                <CartItemCard key={item.id} item={item} />
                            ))}
                        </section>

                        {/* Order Summary */}
                        <aside className="h-fit rounded-2xl bg-white p-6 text-[#3b2922]">
                            <h2 className="text-xl font-bold">Order Summary</h2>

                            {/* Subtotal */}
                            <div className="mt-6 flex justify-between">
                                <span>Subtotal</span>
                                <span>{total.toLocaleString("mn-MN")}₮</span>
                            </div>

                            {/* Discount */}
                            <div className="mt-4 flex justify-between text-green-700">
                                <span>
                                    Discount {percentage > 0 ? `(${percentage}%)` : ""}
                                </span>

                                <span>
                                    −{discountAmount.toLocaleString("mn-MN")}₮
                                </span>
                            </div>

                            {discountLoading && (
                                <p className="mt-2 text-xs text-gray-500">
                                    Checking your discount...
                                </p>
                            )}

                            {percentage > 0 && (
                                <div className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-800">
                                    🎁 Your {percentage}% discount is available!
                                </div>
                            )}

                            <hr className="my-5 border-gray-200" />

                            {/* Estimated Total */}
                            <div className="flex justify-between text-xl font-bold">
                                <span>Estimated Total</span>
                                <span>{finalTotal.toLocaleString("mn-MN")}₮</span>
                            </div>

                            <p className="mt-3 text-xs text-gray-500">
                                Final payment amount will be confirmed at checkout.
                            </p>

                            {/* Checkout Button */}
                            <button
                                type="button"
                                onClick={onCheckout}
                                disabled={placing || discountLoading}
                                className="mt-6 w-full rounded-xl bg-[#6d4936] py-4 font-semibold text-white transition-colors hover:bg-[#533525] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {placing ? "Placing..." : "Place Order"}
                            </button>

                            {/* Error Message */}
                            {error && (
                                <p role="alert" className="mt-4 text-sm text-red-600">
                                    {error}
                                </p>
                            )}
                        </aside>
                    </div>
                )}
            </div>
        </main>
    );
}
