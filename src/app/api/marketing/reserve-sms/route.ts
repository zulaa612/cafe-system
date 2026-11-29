import { connection, NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";

import { db } from "@/app/db";
import { marketingMessages, userDiscounts, users } from "@/app/db/schema";

function authorized(request: Request) {
  const secret = process.env.MARKETING_API_SECRET;
  const token = request.headers
    .get("authorization")
    ?.replace(/^Bearer\s+/i, "");

  if (!secret || !token) return false;

  const hash = (value: string) => createHash("sha256").update(value).digest();

  return timingSafeEqual(hash(secret), hash(token));
}

export async function POST(request: Request) {
  await connection();

  if (!authorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();

    const discountId = body?.discountId;

    if (
      typeof discountId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        discountId,
      )
    ) {
      return NextResponse.json(
        { error: "Invalid discountId" },
        { status: 400 },
      );
    }

    const [discount] = await db
      .select({
        id: userDiscounts.id,
        userId: userDiscounts.userId,
        percentage: userDiscounts.percentage,
        phone: users.phone,
      })
      .from(userDiscounts)
      .innerJoin(users, eq(userDiscounts.userId, users.id))
      .where(
        and(
          eq(userDiscounts.id, discountId),
          eq(userDiscounts.status, "active"),
          gt(userDiscounts.expiresAt, new Date()),
        ),
      )
      .limit(1);

    if (!discount) {
      return NextResponse.json({
        shouldSend: false,
        reason: "Discount not active or expired",
      });
    }

    const [reserved] = await db
      .insert(marketingMessages)
      .values({
        discountId: discount.id,
        userId: discount.userId,
        phone: discount.phone,
        status: "pending",
      })
      .onConflictDoNothing({
        target: marketingMessages.discountId,
      })
      .returning({ id: marketingMessages.id });

    if (!reserved) {
      return NextResponse.json({
        shouldSend: false,
        reason: "SMS already reserved",
      });
    }

    return NextResponse.json({
      shouldSend: true,
      messageId: reserved.id,
      discountId: discount.id,
      userId: discount.userId,
      phone: discount.phone,
      percentage: discount.percentage,
    });
  } catch (error) {
    console.error("Reserve SMS error:", error);

    return NextResponse.json(
      { error: "Failed to reserve SMS" },
      { status: 500 },
    );
  }
}
