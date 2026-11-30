import { NextResponse, connection } from "next/server";
import { desc, eq, inArray } from "drizzle-orm";

import { db } from "@/app/db";
import { orders, orderItems, users } from "@/app/db/schema";
import { requireAdmin } from "@/lib/require-admin";

export async function GET() {
  await connection();

  try {
    const access = await requireAdmin();

    if (!access.authorized) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: access.status },
      );
    }

    const data = await db
      .select({
        id: orders.id,
        status: orders.status,
        paymentStatus: orders.paymentStatus,
        customerType: orders.customerType,
        subtotalAmount: orders.subtotalAmount,
        discountAmount: orders.discountAmount,
        totalAmount: orders.totalAmount,
        createdAt: orders.createdAt,
        customerName: users.name,
        customerPhone: users.phone,
        className: users.className,
        roomNumber: users.roomNumber,
      })
      .from(orders)
      .innerJoin(users, eq(orders.userId, users.id))
      .orderBy(desc(orders.createdAt))
      .limit(100);

    if (data.length === 0) {
      return NextResponse.json([]);
    }

    const items = await db
      .select({
        id: orderItems.id,
        orderId: orderItems.orderId,
        productName: orderItems.productName,
        quantity: orderItems.quantity,
        unitPrice: orderItems.unitPrice,
        subtotal: orderItems.subtotal,
      })
      .from(orderItems)
      .where(
        inArray(
          orderItems.orderId,
          data.map((order) => order.id),
        ),
      );

    const result = data.map((order) => ({
      id: order.id,
      status: order.status,
      paymentStatus: order.paymentStatus,
      customerType: order.customerType,
      subtotalAmount: order.subtotalAmount,
      discountAmount: order.discountAmount,
      totalAmount: order.totalAmount,
      createdAt: order.createdAt.toISOString(),

      customer: {
        name: order.customerName,
        phone: order.customerPhone,
        className: order.className,
        roomNumber: order.roomNumber,
      },

      items: items
        .filter((item) => item.orderId === order.id)
        .map((item) => ({
          id: item.id,
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.subtotal,
        })),
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("GET admin orders:", error);

    return NextResponse.json(
      { error: "Failed to load orders" },
      { status: 500 },
    );
  }
}
