"use client";

import { useEffect, useState } from "react";

type Discount = {
  id: string;
  percentage: number;
  expiresAt: string;
};

export function useActiveDiscount() {
  const [discount, setDiscount] = useState<Discount | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDiscount() {
      try {
        const res = await fetch("/api/discounts/active", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!res.ok) {
          const contentType = res.headers.get("content-type") ?? "";

          if (contentType.includes("application/json")) {
            const data = await res.json();

            throw new Error(
              `Discount API ${res.status}: ${data.error ?? "Unknown error"}`,
            );
          }

          throw new Error(
            `Discount API ${res.status}: Server returned HTML instead of JSON`,
          );
        }

        const data = await res.json();
        if (!controller.signal.aborted) {
          setDiscount(data.discount ?? null);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Discount error:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadDiscount();

    return () => controller.abort();
  }, []);

  return { discount, loading };
}
