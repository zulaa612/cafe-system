import { connection, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { and, desc, eq, gt, isNull } from "drizzle-orm";

import { db } from "@/app/db";
import { users, userDiscounts } from "@/app/db/schema";

export async function GET() {
  await connection();

  try {
    const { userId } = await auth();
    console.log("Clerk user id:", userId);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

   const [user] = await db
  .select({
    id: users.id,
    name: users.name,
    role: users.role,
  })
  .from(users)
  .where(eq(users.clerkId, userId))
  .limit(1);

console.log("CURRENT USER:", user);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const [discount] = await db
      .select({
        id: userDiscounts.id,
        percentage: userDiscounts.percentage,
        expiresAt: userDiscounts.expiresAt,
      })
      .from(userDiscounts)
      .where(
        and(
          eq(userDiscounts.userId, user.id),
          eq(userDiscounts.status, "active"),
          gt(userDiscounts.expiresAt, new Date()),
          isNull(userDiscounts.usedAt),
        ),
      )
      .orderBy(desc(userDiscounts.expiresAt))
      .limit(1);

    return NextResponse.json({
      discount: discount ?? null,
    });
  } catch (error) {
    console.error("GET active discount:", error);

    return NextResponse.json(
      { error: "Failed to load discount" },
      { status: 500 },
    );
  }
}
