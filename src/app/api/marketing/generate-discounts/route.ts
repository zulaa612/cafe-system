import { connection, NextResponse } from "next/server";
import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/app/db";
import { users, userDiscounts } from "@/app/db/schema";

function authorized(request: Request) {
  const secret = process.env.MARKETING_API_SECRET;
  const token = request.headers
    .get("authorization")
    ?.replace(/^Bearer\s+/i, "");

  if (!secret || !token) return false;

  const hash = (value: string) => createHash("sha256").update(value).digest();

  return timingSafeEqual(hash(secret), hash(token));
}

function getCampaignDate() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Ulaanbaatar",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const part = (type: string) =>
    parts.find((item) => item.type === type)?.value;

  return `${part("year")}-${part("month")}-${part("day")}`;
}

export async function POST(request: Request) {
  await connection();

  if (!authorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const userId = body?.userId;

    if (
      typeof userId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        userId,
      )
    ) {
      return NextResponse.json({ error: "Invalid userId" }, { status: 400 });
    }

    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const now = new Date();

    const [existing] = await db
      .select()
      .from(userDiscounts)
      .where(
        and(
          eq(userDiscounts.userId, userId),
          eq(userDiscounts.status, "active"),
          gt(userDiscounts.expiresAt, now),
        ),
      )
      .limit(1);

    if (existing) {
      return NextResponse.json({
        discount: existing,
        created: false,
      });
    }

    const percentage = randomInt(2) === 0 ? 5 : 10;
    const campaignDate = getCampaignDate();

    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const [created] = await db
      .insert(userDiscounts)
      .values({
        userId,
        percentage,
        campaignDate,
        expiresAt,
      })
      .onConflictDoNothing({
        target: [userDiscounts.userId, userDiscounts.campaignDate],
      })
      .returning();

    if (!created) {
      const [saved] = await db
        .select()
        .from(userDiscounts)
        .where(
          and(
            eq(userDiscounts.userId, userId),
            eq(userDiscounts.campaignDate, campaignDate),
          ),
        )
        .limit(1);

      return NextResponse.json({
        discount: saved,
        created: false,
      });
    }

    return NextResponse.json({
      discount: created,
      created: true,
    });
  } catch (error) {
    console.error("Generate discount error:", error);

    return NextResponse.json(
      { error: "Failed to generate discount" },
      { status: 500 },
    );
  }
}
