import type { CustomerHistory } from "@/app/admin/activity/types";
import { CustomerCard } from "./customer-card";

export function CustomerList({
    customers,
}: {
    customers: CustomerHistory[];
}) {
    if (customers.length === 0) {
        return (
            <p className="relative z-10 w-full rounded-2xl border backdrop-blur-md md:p-10 border-white/40 p-5 shadow-2xl text-center">
                No orders for this week.
            </p>
        );
    }

    return (
        <div className="space-y-4">
            {customers.map((customer) => (
                <CustomerCard key={customer.id} customer={customer} />
            ))}
        </div>
    );
}