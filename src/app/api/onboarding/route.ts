import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/app/db";
import { users } from "@/app/db/schema";

export async function POST(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, userId))
      .limit(1);

    if (existingUser?.role === "admin") {
      return NextResponse.json({
        message: "Admin account",
        redirectTo: "/admin/products",
      });
    }

    if (existingUser) {
      return NextResponse.json({
        message: "Profile already exists",
        redirectTo: "/menu",
      });
    }

    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 },
      );
    }

    const data = body as Record<string, unknown>;

    const name = typeof data.name === "string" ? data.name.trim() : "";

    const phone = typeof data.phone === "string" ? data.phone : "";

    const className =
      typeof data.className === "string" ? data.className.trim() : "";

    const roomNumber =
      typeof data.roomNumber === "string" ? data.roomNumber.trim() : "";

    if (name.length < 2 || name.length > 100 || !/^\+976\d{8}$/.test(phone)) {
      return NextResponse.json(
        { error: "Invalid name or phone number" },
        { status: 400 },
      );
    }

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

    const [user] = await db
      .insert(users)
      .values({
        clerkId: userId,
        name,
        phone,
        className,
        roomNumber,
      })
      .onConflictDoNothing({
        target: users.clerkId,
      })
      .returning({
        id: users.id,
        role: users.role,
      });

    if (!user) {
      return NextResponse.json({
        message: "Profile already exists",
        redirectTo: "/auth/redirect",
      });
    }

    return NextResponse.json(
      {
        message: "Profile created",
        redirectTo: "/menu",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Onboarding failed:", error);

    return NextResponse.json(
      { error: "Unable to save profile." },
      { status: 500 },
    );
  }
}
