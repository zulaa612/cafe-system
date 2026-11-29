import type { CustomerHistory } from "@/app/admin/activity/types";
import { CustomerCard } from "./customer-card";

export function CustomerList({
    customers,
}: {
    customers: CustomerHistory[];
}) {
    if (customers.length === 0) {
        return (
            <p className="rounded-2xl bg-white p-8 text-center">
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