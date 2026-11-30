
import { Suspense, type ReactNode } from "react";
import CustomerGuard from "@/components/auth/customer-guard";

export default function OrdersLayout({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <Suspense fallback={<p>Loading...</p>}>
            <CustomerGuard>{children}</CustomerGuard>
        </Suspense>
    );
}
