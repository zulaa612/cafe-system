
import { Suspense, type ReactNode } from "react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";

import { db } from "@/app/db";
import { users } from "@/app/db/schema";

async function CompleteProfileGuard({
    children,
}: {
    children: ReactNode;
}): Promise<ReactNode> {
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
        user.className?.trim() &&
        user.roomNumber?.trim()
    ) {
        redirect("/menu");
    }

    return <>{children}</>;
}

export default function CompleteProfileLayout({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <Suspense fallback={<p>Loading...</p>}>
            <CompleteProfileGuard>
                {children}
            </CompleteProfileGuard>
        </Suspense>
    );
}
