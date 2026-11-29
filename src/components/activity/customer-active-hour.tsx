import type { CustomerHistory } from "@/app/admin/activity/types";

type Props = {
    customer: CustomerHistory;
};

export function CustomerActiveHour({ customer }: Props) {
    const hours = new Map<number, number>();

    const formatter = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Ulaanbaatar",
        hour: "2-digit",
        hourCycle: "h23",
    });

    for (const order of customer.orders) {
        const hour = Number(
            formatter.format(new Date(order.createdAt)),
        );

        hours.set(hour, (hours.get(hour) ?? 0) + 1);
    }

    const mostActive = [...hours.entries()].sort(
        (a, b) => b[1] - a[1] || a[0] - b[0],
    )[0];

    const hourLabel = mostActive
        ? `${String(mostActive[0]).padStart(2, "0")}:00 – ${String(
            (mostActive[0] + 1) % 24,
        ).padStart(2, "0")}:00`
        : "No purchases";

    return (
        <div className="relative z-10 w-full rounded-2xl border backdrop-blur-md md:p-10 border-white/40 p-5 shadow-2xl text-center">
            <p className="text-sm text-white">
                Most Active Hour
            </p>

            <p className="mt-2 text-lg font-bold text-white">
                {hourLabel}
            </p>

            <p className="mt-1 text-xs text-white">
                {mostActive ? `${mostActive[1]} orders` : "No data"}
            </p>
        </div>
    );
}