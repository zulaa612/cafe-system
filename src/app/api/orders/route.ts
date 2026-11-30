import { connection, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { and, desc, eq, gt, inArray, isNull, notExists } from "drizzle-orm";

import { db } from "@/app/db";
import {
  users,
  orders,
  products,
  orderItems,
  userDiscounts,
} from "@/app/db/schema";

type CartItem = {
  productId: string;
  quantity: number;
};

type OrderLineItem = {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
};

type CustomerType = "student" | "teacher";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const MAX_AMOUNT = 2147483647;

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
        customerType: orders.customerType,
        totalAmount: orders.totalAmount,
        subtotalAmount: orders.subtotalAmount,
        discountAmount: orders.discountAmount,
        discountId: orders.discountId,
        wireIntentId: orders.wireIntentId,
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
      .select({
        id: users.id,
        role: users.role,
        className: users.className,
        roomNumber: users.roomNumber,
      })
      .from(users)
      .where(eq(users.clerkId, userId))
      .limit(1);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.role === "admin") {
      return NextResponse.json(
        { error: "Admin cannot place customer orders" },
        { status: 403 },
      );
    }

    if (!user.className?.trim() || !user.roomNumber?.trim()) {
      return NextResponse.json(
        {
          error: "Please complete your class and room number first.",
          redirectTo: "/complete-profile",
        },
        { status: 409 },
      );
    }

    const body = await request.json().catch(() => null);

    const items: unknown = body?.items;
    const expectedTotal: unknown = body?.expectedTotal;
    const expectedDiscountId: unknown = body?.expectedDiscountId;
    const customerType: unknown = body?.customerType ?? "student";

    if (customerType !== "student" && customerType !== "teacher") {
      return NextResponse.json(
        { error: "Invalid customer type" },
        { status: 400 },
      );
    }

    const selectedCustomerType: CustomerType = customerType;

    if (
      typeof expectedTotal !== "number" ||
      !Number.isSafeInteger(expectedTotal) ||
      expectedTotal <= 0 ||
      expectedTotal > MAX_AMOUNT ||
      !(
        expectedDiscountId === null ||
        (typeof expectedDiscountId === "string" &&
          UUID_REGEX.test(expectedDiscountId))
      )
    ) {
      return NextResponse.json(
        { error: "Invalid checkout information" },
        { status: 400 },
      );
    }

    if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
      return NextResponse.json({ error: "Invalid cart" }, { status: 400 });
    }

    const cart: CartItem[] = [];

    for (const item of items) {
      if (
        !item ||
        typeof item.productId !== "string" ||
        !UUID_REGEX.test(item.productId) ||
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

    const productIds = cart.map((item) => item.productId);

    if (new Set(productIds).size !== productIds.length) {
      return NextResponse.json(
        { error: "Duplicate product IDs" },
        { status: 400 },
      );
    }

    const foundProducts = await db
      .select()
      .from(products)
      .where(inArray(products.id, productIds));

    const productMap = new Map(
      foundProducts.map((product) => [product.id, product]),
    );

    const lineItems: OrderLineItem[] = [];

    for (const item of cart) {
      const product = productMap.get(item.productId);

      if (
        !product ||
        !product.isAvailable ||
        !Number.isSafeInteger(product.price) ||
        product.price <= 0
      ) {
        return NextResponse.json(
          { error: "Product unavailable" },
          { status: 409 },
        );
      }

      const subtotal = product.price * item.quantity;

      if (!Number.isSafeInteger(subtotal) || subtotal > MAX_AMOUNT) {
        return NextResponse.json(
          { error: "Invalid item subtotal" },
          { status: 400 },
        );
      }

      lineItems.push({
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        unitPrice: product.price,
        subtotal,
      });
    }

    const subtotalAmount = lineItems.reduce(
      (sum, item) => sum + item.subtotal,
      0,
    );

    if (
      !Number.isSafeInteger(subtotalAmount) ||
      subtotalAmount <= 0 ||
      subtotalAmount > MAX_AMOUNT
    ) {
      return NextResponse.json(
        { error: "Invalid total amount" },
        { status: 400 },
      );
    }

    const order = await db.transaction(async (tx) => {
      let discountAmount = 0;
      let selectedDiscountId: string | null = null;

      if (selectedCustomerType === "teacher") {
        discountAmount = Math.floor((subtotalAmount * 50) / 100);
      } else {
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
              notExists(
                tx
                  .select({ id: orders.id })
                  .from(orders)
                  .where(eq(orders.discountId, userDiscounts.id)),
              ),
            ),
          )
          .orderBy(desc(userDiscounts.expiresAt))
          .limit(1);

        const percentage =
          discount && [5, 10].includes(discount.percentage)
            ? discount.percentage
            : 0;

        discountAmount = Math.floor((subtotalAmount * percentage) / 100);

        selectedDiscountId = percentage > 0 ? discount!.id : null;
      }

      const finalAmount = subtotalAmount - discountAmount;

      if (
        finalAmount !== expectedTotal ||
        selectedDiscountId !== expectedDiscountId
      ) {
        throw new Error("CHECKOUT_QUOTE_CHANGED");
      }

      const [newOrder] = await tx
        .insert(orders)
        .values({
          userId: user.id,
          customerType: selectedCustomerType,
          status: "pending",
          paymentStatus: "unpaid",
          subtotalAmount,
          discountAmount,
          discountId: selectedDiscountId,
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

    return NextResponse.json(order, {
      status: 201,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "CHECKOUT_QUOTE_CHANGED") {
      return NextResponse.json(
        {
          error:
            "Your cart price or discount has changed. Please refresh your cart before placing the order.",
        },
        { status: 409 },
      );
    }

    const dbError = error as {
      code?: string;
      constraint_name?: string;
      cause?: {
        code?: string;
        constraint_name?: string;
      };
    };

    const code = dbError.cause?.code ?? dbError.code;

    const constraint =
      dbError.cause?.constraint_name ?? dbError.constraint_name;

    if (code === "23505" && constraint === "orders_discount_id_unique") {
      return NextResponse.json(
        {
          error:
            "This discount is already reserved by another order. Please refresh your cart.",
        },
        { status: 409 },
      );
    }

    console.error("POST orders:", error);

    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 },
    );
  }
}
