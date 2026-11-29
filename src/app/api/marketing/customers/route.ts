import { connection, NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/app/db";
import { users } from "@/app/db/schema";

function authorized(request: Request) {
  const secret = process.env.MARKETING_API_SECRET;
  const token = request.headers
    .get("authorization")
    ?.replace(/^Bearer\s+/i, "");

  if (!secret || !token) return false;

  const hash = (value: string) => createHash("sha256").update(value).digest();

  return timingSafeEqual(hash(secret), hash(token));
}

export async function GET(request: Request) {
  await connection();

  if (!authorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const customers = await db
      .select({
        id: users.id,
        name: users.name,
        phone: users.phone,
      })
      .from(users)
      .where(eq(users.role, "customer"))
      .limit(100);

    return NextResponse.json({
      customers,
      count: customers.length,
    });
  } catch (error) {
    console.error("GET marketing customers:", error);

    return NextResponse.json(
      { error: "Failed to load customers" },
      { status: 500 },
    );
  }
}
