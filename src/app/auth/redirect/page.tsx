
import { Suspense, type ReactNode } from "react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";

import { db } from "@/app/db";
import { users } from "@/app/db/schema";
import { CoffeeBackground } from "@/components/ui/CoffeeBackground";

async function RedirectByRole(): Promise<ReactNode> {
    const { userId } = await auth();

    if (!userId) {
        redirect("/");
    }

    const [user] = await db
        .select({
            role: users.role,
            className: users.className,
            roomNumber: users.roomNumber,
        })
        .from(users)
        .where(eq(users.clerkId, userId))
        .limit(1);

    if (user?.role === "admin") {
        redirect("/admin/products");
    }

    if (!user) {
        redirect("/onboarding");
    }

    if (
        !user.className?.trim() ||
        !user.roomNumber?.trim()
    ) {
        redirect("/complete-profile");
    }

    redirect("/menu");
}

export default function AuthRedirectPage() {
    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-[#351200] via-[#c57a4f] to-[#2b1101] p-5">
            <CoffeeBackground />

            <Suspense
                fallback={
                    <p className="relative p-10 text-white">
                        Loading...
                    </p>
                }
            >
                <RedirectByRole />
            </Suspense>
        </div>
    );
}
