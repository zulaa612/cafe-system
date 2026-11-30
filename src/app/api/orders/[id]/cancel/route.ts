import { connection, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/app/db";
import { orders, users } from "@/app/db/schema";

type Context = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: Request, { params }: Context) {
  await connection();

  const { id } = await params;

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      id,
    )
  ) {
    return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
  }

  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.clerkId, userId))
      .limit(1);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const result = await db.transaction(async (tx) => {
      const [order] = await tx
        .select()
        .from(orders)
        .where(and(eq(orders.id, id), eq(orders.userId, user.id)))
        .for("update")
        .limit(1);

      if (!order) {
        return { error: "Order not found", status: 404 };
      }

      if (
        order.status !== "pending" ||
        order.paymentStatus !== "unpaid" ||
        order.wireIntentId !== null
      ) {
        return {
          error: "This order cannot be cancelled here",
          status: 409,
        };
      }

      await tx
        .update(orders)
        .set({
          status: "cancelled",
          discountId: null,
        })
        .where(eq(orders.id, order.id));

      return {
        success: true,
        orderId: order.id,
        releasedDiscount: Boolean(order.discountId),
      };
    });

    if ("error" in result) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status },
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Cancel order:", error);

    return NextResponse.json(
      { error: "Failed to cancel order" },
      { status: 500 },
    );
  }
}
