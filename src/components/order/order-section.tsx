import type { ReactNode } from "react";
import { OrdersTabs } from "./orders-tabs";

export function OrdersSection({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <div className="mx-auto w-full max-w-6xl space-y-6">
            <OrdersTabs />
            {children}
        </div>
    );
}