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
                <div key={label} className="relative z-10 w-full rounded-2xl border backdrop-blur-md md:p-10 border-white/40 p-5 shadow-2xl">
                    <p className="text-sm">{label}</p>
                    <p className="mt-2 text-3xl font-bold">{value}</p>
                </div>
            ))}
        </div>
    );
}