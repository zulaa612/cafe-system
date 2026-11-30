import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

import { db } from "@/app/db";
import { users } from "@/app/db/schema";

export async function PATCH(request: Request) {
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
        { error: "Admin does not need a profile" },
        { status: 403 },
      );
    }

    const body: unknown = await request.json().catch(() => null);

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const data = body as Record<string, unknown>;

    const className =
      typeof data.className === "string" ? data.className.trim() : "";

    const roomNumber =
      typeof data.roomNumber === "string" ? data.roomNumber.trim() : "";

    if (
      className.length < 1 ||
      className.length > 50 ||
      roomNumber.length < 1 ||
      roomNumber.length > 20
    ) {
      return NextResponse.json(
        { error: "Invalid class or room number" },
        { status: 400 },
      );
    }

    await db
      .update(users)
      .set({
        className: user.className?.trim() || className,
        roomNumber: user.roomNumber?.trim() || roomNumber,
      })
      .where(eq(users.id, user.id));

    return NextResponse.json({
      message: "Profile completed",
      redirectTo: "/menu",
    });
  } catch (error) {
    console.error("Complete profile:", error);

    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 },
    );
  }
}
