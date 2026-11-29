import type { CustomerHistory } from "@/app/admin/activity/types";
import { CustomerActiveHour } from "./customer-active-hour";

type Props = {
    customer: CustomerHistory;
};

export function CustomerPreferences({ customer }: Props) {
    const drinks = new Map<string, number>();

    for (const order of customer.orders) {
        for (const item of order.items) {
            drinks.set(
                item.productName,
                (drinks.get(item.productName) ?? 0) + item.quantity,
            );
        }
    }

    const favorites = [...drinks.entries()].sort(
        (a, b) => b[1] - a[1],
    );

    const totalDrinks = favorites.reduce(
        (sum, [, quantity]) => sum + quantity,
        0,
    );

    return (
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="relative z-10 w-full rounded-2xl border backdrop-blur-md md:p-10 border-white/40 p-5 shadow-2xl text-center">
                <p className="text-sm text-white">
                    Most Ordered Drink
                </p>

                <p className="mt-2 font-bold text-white">
                    {favorites[0]?.[0] ?? "No purchases"}
                </p>
            </div>

            <div className="relative z-10 w-full rounded-2xl border backdrop-blur-md md:p-10 border-white/40 p-5 shadow-2xl text-center">
                <p className="text-sm text-white">
                    Total Items Purchased
                </p>

                <p className="mt-2 text-xl font-bold text-white">
                    {totalDrinks}
                </p>
            </div>

            <CustomerActiveHour customer={customer} />
        </div>
    );
}