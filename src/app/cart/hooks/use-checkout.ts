"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart/cart-provider";

type CustomerType = "student" | "teacher";

type CheckoutQuote = {
  customerType: CustomerType;
  expectedTotal: number;
  expectedDiscountId: string | null;
};

export function useCheckout() {
  const router = useRouter();
  const { items, ready, clearCart } = useCart();

  const [placing, setPlacing] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState<string | null>(null);

  async function placeOrder(quote: CheckoutQuote) {
    if (!ready || !items.length || placing) return;

    setPlacing(true);
    setError("");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
          })),
          customerType: quote.customerType,
          expectedTotal: quote.expectedTotal,
          expectedDiscountId: quote.expectedDiscountId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 409 && data.redirectTo === "/complete-profile") {
          router.push("/complete-profile");
          return;
        }

        throw new Error(data.error ?? "Order failed");
      }

      if (typeof data.id !== "string") {
        throw new Error("Invalid order response");
      }

      setOrderId(data.id);
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order failed");
    } finally {
      setPlacing(false);
    }
  }

  async function payOrder() {
    if (!orderId || paying) return;

    setPaying(true);
    setError("");

    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Payment failed");
      }

      if (
        typeof data.url !== "string" ||
        !data.url.startsWith("https://pay.wire.mn/")
      ) {
        throw new Error("Invalid payment URL");
      }

      window.location.assign(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed");
      setPaying(false);
    }
  }

  return {
    placing,
    paying,
    error,
    orderId,
    placeOrder,
    payOrder,
  };
}
