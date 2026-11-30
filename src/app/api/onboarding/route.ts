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
        user: existingUser,
        redirectTo: "/menu",
      });
    }

    const body = await request.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";

    const phone = body.phone;

    if (
      name.length < 2 ||
      name.length > 100 ||
      typeof phone !== "string" ||
      !/^\+976\d{8}$/.test(phone)
    ) {
      return NextResponse.json(
        { error: "Invalid name or phone number" },
        { status: 400 },
      );
    }

    const [user] = await db
      .insert(users)
      .values({
        clerkId: userId,
        name,
        phone,
      })
      .onConflictDoNothing({
        target: users.clerkId,
      })
      .returning();

    if (!user) {
      return NextResponse.json({
        message: "Profile already exists",
        redirectTo: "/auth/redirect",
      });
    }

    return NextResponse.json(
      {
        message: "Profile created",
        user,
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
