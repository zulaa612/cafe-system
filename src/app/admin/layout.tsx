import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { AdminNavbar } from "@/components/admin/admin-navbar";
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
        <>
            <AdminNavbar />
            <main className="mx-auto max-w-7xl px-6 py-8">
                {children}
            </main>
        </>
    );
}

export default function AdminLayout({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <div className="min-h-screen bg-[#faf7f2] text-[#3b2922]">
            <Suspense fallback={<p className="p-8">Loading admin...</p>}>
                <AdminContent>{children}</AdminContent>
            </Suspense>
        </div>
    );
}