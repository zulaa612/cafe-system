import type { CustomerHistory } from "@/app/admin/activity/types";

export function ActivityStats({
    customers,
}: {
    customers: CustomerHistory[];
}) {
    const orders = customers.reduce(
        (sum, customer) => sum + customer.orders.length,
        0,
    );

    return (
        <div className="grid grid-cols-2 gap-4">
            {[
                ["Customers", customers.length],
                ["Orders", orders],
            ].map(([label, value]) => (
                <div key={label} className="rounded-2xl bg-white p-5">
                    <p className="text-sm text-gray-500">{label}</p>
                    <p className="mt-2 text-3xl font-bold">{value}</p>
                </div>
            ))}
        </div>
    );
}