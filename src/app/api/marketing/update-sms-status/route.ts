import { connection, NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { and, eq } from "drizzle-orm";

import { db } from "@/app/db";
import { marketingMessages } from "@/app/db/schema";

function authorized(request: Request) {
  const secret = process.env.MARKETING_API_SECRET;
  const token = request.headers
    .get("authorization")
    ?.replace(/^Bearer\s+/i, "");

  if (!secret || !token) return false;

  const hash = (value: string) => createHash("sha256").update(value).digest();

  return timingSafeEqual(hash(secret), hash(token));
}

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  await connection();

  if (!authorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();

    const { messageId, providerMessageId, status, sandbox } = body;

    if (
      typeof messageId !== "string" ||
      !uuidPattern.test(messageId) ||
      typeof providerMessageId !== "string" ||
      !uuidPattern.test(providerMessageId) ||
      typeof sandbox !== "boolean" ||
      !["sent", "failed"].includes(status)
    ) {
      return NextResponse.json({ error: "Invalid SMS data" }, { status: 400 });
    }

    const [message] = await db
      .select({
        id: marketingMessages.id,
        status: marketingMessages.status,
        providerMessageId: marketingMessages.providerMessageId,
      })
      .from(marketingMessages)
      .where(eq(marketingMessages.id, messageId))
      .limit(1);

    if (!message) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }

    if (message.status !== "pending") {
      return NextResponse.json({
        updated: false,
        reason: "Message already finalized",
      });
    }

    if (
      message.providerMessageId &&
      message.providerMessageId !== providerMessageId
    ) {
      return NextResponse.json(
        { error: "Provider message mismatch" },
        { status: 409 },
      );
    }

    const [updated] = await db
      .update(marketingMessages)
      .set(
        sandbox
          ? {
              sandboxTestedAt: new Date(),
              providerMessageId,
            }
          : {
              status,
              providerMessageId,
              sentAt: status === "sent" ? new Date() : null,
            },
      )
      .where(
        and(
          eq(marketingMessages.id, messageId),
          eq(marketingMessages.status, "pending"),
        ),
      )
      .returning({
        id: marketingMessages.id,
        status: marketingMessages.status,
      });

    return NextResponse.json({
      updated: Boolean(updated),
      sandbox,
      message: updated ?? null,
    });
  } catch (error) {
    console.error("Update SMS status:", error);

    return NextResponse.json(
      { error: "Failed to update SMS status" },
      { status: 500 },
    );
  }
}
