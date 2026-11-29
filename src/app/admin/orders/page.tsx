import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";
import { OrdersSection } from "@/components/order/order-section";
import OrdersManager from "./order-manager";

async function OrdersContent() {
    const access = await requireAdmin();

    if (!access.authorized) {
        redirect(access.status === 401 ? "/sign-in" : "/menu");
    }

    return (
        <OrdersSection>
            <OrdersManager />
        </OrdersSection>
    );
}

export default function AdminOrdersPage() {
    return (
        <Suspense fallback={<p className="p-8 text-white">Loading orders...</p>}>
            <OrdersContent />
        </Suspense>
    );
}