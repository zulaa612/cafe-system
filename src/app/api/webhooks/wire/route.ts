import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { and, eq, inArray, sql } from "drizzle-orm";

import { db } from "@/app/db";
import { orders, userDiscounts } from "@/app/db/schema";
import { wireRequest } from "@/lib/wire";

type WireEvent = {
  id: string;
  type: string;
  data?: {
    id: string;
  };
};

type PaymentIntent = {
  id: string;
  status: string;
  amount: number;
  currency: string;
};

function verifySignature(raw: string, header: string) {
  const secret = process.env.WIRE_WEBHOOK_SECRET;

  if (!secret) return "missing_secret";
  if (!header) return "missing_header";

  const parts = Object.fromEntries(
    header.split(",").map((part) => {
      const index = part.indexOf("=");
      return [part.slice(0, index).trim(), part.slice(index + 1).trim()];
    }),
  );

  const timestamp = parts.t;
  const signature = parts.v1;

  if (!timestamp || !signature) return "invalid_header";

  if (!/^\d+$/.test(timestamp) || !/^[a-f0-9]{64}$/i.test(signature)) {
    return "invalid_format";
  }

  const age = Math.abs(Date.now() / 1000 - Number(timestamp));

  if (age > 300) return "expired_timestamp";

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${raw}`)
    .digest();

  const received = Buffer.from(signature, "hex");

  if (!crypto.timingSafeEqual(expected, received)) {
    return "signature_mismatch";
  }

  return "valid";
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    message: "Wire webhook endpoint is reachable",
  });
}

export async function POST(request: Request) {
  try {
    const raw = await request.text();

    const signature = request.headers.get("WirePayment-Signature") ?? "";

    const verification = verifySignature(raw, signature);

    if (verification !== "valid") {
      console.error("WIRE SIGNATURE FAILED:", verification);

      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const event = JSON.parse(raw) as WireEvent;

    console.log("WIRE EVENT:", event.type);

    if (event.type === "endpoint.verification") {
      return NextResponse.json({ received: true });
    }

    if (event.type !== "payment_intent.succeeded") {
      return NextResponse.json({ received: true });
    }

    if (!event.data?.id) {
      return NextResponse.json({ error: "Invalid event" }, { status: 400 });
    }

    const intent = await wireRequest<PaymentIntent>(
      `/payment_intents/${event.data.id}`,
    );

    if (intent.status !== "succeeded") {
      return NextResponse.json(
        { error: "Payment not confirmed" },
        { status: 409 },
      );
    }

    const result = await db.transaction(async (tx) => {
      const [order] = await tx
        .select()
        .from(orders)
        .where(eq(orders.wireIntentId, intent.id))
        .for("update")
        .limit(1);

      if (
        !order ||
        order.totalAmount !== intent.amount ||
        intent.currency !== "MNT"
      ) {
        return { error: "Payment mismatch" } as const;
      }

      if (!["unpaid", "pending", "paid"].includes(order.paymentStatus)) {
        return { error: "Payment state conflict" } as const;
      }

      const alreadyPaid = order.paymentStatus === "paid";
      const paidAt = order.paidAt ?? new Date();

      if (!alreadyPaid) {
        const [updatedOrder] = await tx
          .update(orders)
          .set({
            paymentStatus: "paid",
            paidAt,
          })
          .where(
            and(
              eq(orders.id, order.id),
              inArray(orders.paymentStatus, ["unpaid", "pending"]),
            ),
          )
          .returning({ id: orders.id });

        if (!updatedOrder) {
          throw new Error("Order payment update failed");
        }
      }

      if (order.discountId) {
        const [updatedDiscount] = await tx
          .update(userDiscounts)
          .set({
            status: "used",
            usedAt: sql`COALESCE(${userDiscounts.usedAt}, ${paidAt})`,
          })
          .where(
            and(
              eq(userDiscounts.id, order.discountId),
              eq(userDiscounts.userId, order.userId),
            ),
          )
          .returning({
            id: userDiscounts.id,
            status: userDiscounts.status,
          });

        if (!updatedDiscount) {
          throw new Error("Order discount update failed");
        }
      }

      return {
        received: true,
        alreadyPaid,
        orderId: order.id,
        discountUpdated: Boolean(order.discountId),
      } as const;
    });

    if ("error" in result) {
      console.error("WIRE WEBHOOK:", result.error);

      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    console.log("WIRE PAYMENT SUCCESS", result);

    return NextResponse.json(result);
  } catch (error) {
    console.error("WIRE WEBHOOK ERROR:", error);

    return NextResponse.json({ error: "Webhook failed" }, { status: 500 });
  }
}
