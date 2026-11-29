import { connection, NextResponse } from "next/server";
import { desc, eq, inArray, sql, and, ne } from "drizzle-orm";
import { orders, orderItems, products, users } from "@/app/db/schema";
import { db } from "@/app/db";
import { requireAdmin } from "@/lib/require-admin";

export async function GET(request: Request) {
  await connection();

  try {
    const access = await requireAdmin();

    if (!access.authorized) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: access.status },
      );
    }

    const weekStart = new URL(request.url).searchParams.get("weekStart");

    if (!weekStart || !/^\d{4}-\d{2}-\d{2}$/.test(weekStart)) {
      return NextResponse.json({ error: "Invalid week" }, { status: 400 });
    }

    const date = new Date(`${weekStart}T00:00:00Z`);

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== weekStart ||
      date.getUTCDay() !== 1
    ) {
      return NextResponse.json(
        { error: "Week must start on Monday" },
        { status: 400 },
      );
    }

    const localCreatedAt = sql`
      (${orders.createdAt} AT TIME ZONE 'Asia/Ulaanbaatar')
    `;

    const data = await db
      .select({
        id: orders.id,
        userId: users.id,
        customerName: users.name,
        customerPhone: users.phone,
        status: orders.status,
        paymentStatus: orders.paymentStatus,
        totalAmount: orders.totalAmount,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .innerJoin(users, eq(orders.userId, users.id))
      .where(
        sql`
        ${localCreatedAt} >= CAST(${weekStart} AS date)
        AND ${localCreatedAt} <
          CAST(${weekStart} AS date) + INTERVAL '7 days'
      `,
      )
      .orderBy(desc(orders.createdAt))
      .limit(500);

    if (data.length === 0) {
      return NextResponse.json({ customers: [] });
    }

    const items = await db
      .select({
        orderId: orderItems.orderId,
        productName: products.name,
        quantity: orderItems.quantity,
        subtotal: orderItems.subtotal,
      })
      .from(orderItems)
      .leftJoin(products, eq(orderItems.productId, products.id))
      .where(
        and(
          eq(orders.paymentStatus, "paid"),
          ne(orders.status, "cancelled"),
          sql`
      ${localCreatedAt} >= CAST(${weekStart} AS date)
      AND ${localCreatedAt} <
        CAST(${weekStart} AS date) + INTERVAL '7 days'
    `,
        ),
      )
      .orderBy(desc(orders.createdAt))
      .limit(500);

    const itemMap = new Map<string, typeof items>();

    for (const item of items) {
      const list = itemMap.get(item.orderId) ?? [];
      list.push(item);
      itemMap.set(item.orderId, list);
    }

    type Customer = {
      id: string;
      name: string;
      phone: string;
      orders: {
        id: string;
        createdAt: string;
        status: string;
        paymentStatus: string;
        totalAmount: number;
        items: {
          productName: string;
          quantity: number;
          subtotal: number;
        }[];
      }[];
    };

    const customerMap = new Map<string, Customer>();

    for (const order of data) {
      if (!customerMap.has(order.userId)) {
        customerMap.set(order.userId, {
          id: order.userId,
          name: order.customerName,
          phone: order.customerPhone,
          orders: [],
        });
      }

      customerMap.get(order.userId)!.orders.push({
        id: order.id,
        createdAt: order.createdAt.toISOString(),
        status: order.status,
        paymentStatus: order.paymentStatus,
        totalAmount: order.totalAmount,
        items: (itemMap.get(order.id) ?? []).map((item) => ({
          productName: item.productName ?? "Deleted product",
          quantity: item.quantity,
          subtotal: item.subtotal,
        })),
      });
    }

    return NextResponse.json({
      customers: Array.from(customerMap.values()),
    });
  } catch (error) {
    console.error("GET weekly activity:", error);

    return NextResponse.json(
      { error: "Failed to load weekly activity" },
      { status: 500 },
    );
  }
}
