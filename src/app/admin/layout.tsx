import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { CoffeeBackground } from "@/components/ui/CoffeeBackground";
import { requireAdmin } from "@/lib/require-admin";

async function AdminContent({
    children,
}: {
    children: ReactNode;
}) {
    const access = await requireAdmin();

    if (!access.authorized) {
        redirect(access.status === 401 ? "/" : "/menu");
    }

    return (
        <div className="relative z-10 mx-auto max-w-7xl px-6 py-8">
            {children}
        </div>
    );
}

export default function AdminLayout({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <div className="relative min-h-screen overflow-hidden bg-linear-to-br from-[#351200] via-[#c57a4f] to-[#2b1101] text-white">
            <CoffeeBackground />

            <Suspense fallback={<p className="relative z-10 p-8">Loading...</p>}>
                <AdminContent>{children}</AdminContent>
            </Suspense>
        </div>
    );
}