import { connection, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import {
  and,
  desc,
  eq,
  gt,
  inArray,
  isNull,
  notInArray,
  sql,
} from "drizzle-orm";
import {
  users,
  orders,
  products,
  orderItems,
  userDiscounts,
} from "@/app/db/schema";
import { db } from "@/app/db";

type CartItem = {
  productId: string;
  quantity: number;
};

export async function GET() {
  await connection();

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

    const data = await db
      .select({
        id: orders.id,
        status: orders.status,
        paymentStatus: orders.paymentStatus,
        totalAmount: orders.totalAmount,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(eq(orders.userId, user.id))
      .orderBy(desc(orders.createdAt))
      .limit(100);

    return NextResponse.json(data);
  } catch (error) {
    console.error("GET orders:", error);

    return NextResponse.json(
      { error: "Failed to load orders" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  await connection();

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

    const body = await request.json().catch(() => null);
    const items: unknown = body?.items;

    if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
      return NextResponse.json({ error: "Invalid cart" }, { status: 400 });
    }

    const cart: CartItem[] = [];

    for (const item of items) {
      if (
        !item ||
        typeof item.productId !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          item.productId,
        ) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 20
      ) {
        return NextResponse.json(
          { error: "Invalid cart item" },
          { status: 400 },
        );
      }

      cart.push({
        productId: item.productId,
        quantity: item.quantity,
      });
    }

    const ids = cart.map((item) => item.productId);

    if (new Set(ids).size !== ids.length) {
      return NextResponse.json(
        { error: "Duplicate product IDs" },
        { status: 400 },
      );
    }

    const foundProducts = await db
      .select()
      .from(products)
      .where(inArray(products.id, ids));

    const productMap = new Map(
      foundProducts.map((product) => [product.id, product]),
    );

    const lineItems = cart.map((item) => {
      const product = productMap.get(item.productId);

      if (
        !product ||
        !product.isAvailable ||
        !Number.isSafeInteger(product.price) ||
        product.price <= 0
      ) {
        throw new Error("Product unavailable");
      }

      return {
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        unitPrice: product.price,
        subtotal: product.price * item.quantity,
      };
    });

    const totalAmount = lineItems.reduce((sum, item) => sum + item.subtotal, 0);

    if (
      !Number.isSafeInteger(totalAmount) ||
      totalAmount <= 0 ||
      totalAmount > 2147483647 ||
      lineItems.some((item) => !Number.isSafeInteger(item.subtotal))
    ) {
      return NextResponse.json(
        { error: "Invalid total amount" },
        { status: 400 },
      );
    }

    const order = await db.transaction(async (tx) => {
      const [discount] = await tx
        .select({
          id: userDiscounts.id,
          percentage: userDiscounts.percentage,
        })
        .from(userDiscounts)
        .where(
          and(
            eq(userDiscounts.userId, user.id),
            eq(userDiscounts.status, "active"),
            gt(userDiscounts.expiresAt, new Date()),
            isNull(userDiscounts.usedAt),

            notInArray(
              userDiscounts.id,
              tx
                .select({ id: orders.discountId })
                .from(orders)
                .where(sql`${orders.discountId} IS NOT NULL`),
            ),
          ),
        )
        .orderBy(desc(userDiscounts.expiresAt))
        .limit(1);

      const percentage =
        discount && [5, 10].includes(discount.percentage)
          ? discount.percentage
          : 0;

      const discountAmount = Math.floor((totalAmount * percentage) / 100);

      const finalAmount = totalAmount - discountAmount;

      const [newOrder] = await tx
        .insert(orders)
        .values({
          userId: user.id,
          status: "pending",
          paymentStatus: "unpaid",
          subtotalAmount: totalAmount,
          discountAmount,
          discountId: percentage > 0 ? discount!.id : null,
          totalAmount: finalAmount,
        })
        .returning();

      await tx.insert(orderItems).values(
        lineItems.map((item) => ({
          orderId: newOrder.id,
          ...item,
        })),
      );

      return newOrder;
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error("POST orders:", error);

    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 },
    );
  }
}
