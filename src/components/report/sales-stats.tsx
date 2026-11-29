import type { Report } from "@/app/admin/reports/types";
import { formatMoney } from "@/app/admin/reports/types";

export default function SalesStats({
    report,
}: {
    report: Report;
}) {
    const stats = [
        {
            label: "Total Revenue",
            value: formatMoney(report.totalRevenue),
        },
        {
            label: "Paid Orders",
            value: String(report.paidOrders),
        },
        {
            label: "Average Order",
            value: formatMoney(report.averageOrder),
        },
        {
            label: "Awaiting Payment",
            value: String(report.awaitingPayment),
        },
    ];

    return (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
                <div
                    key={stat.label}
                    className="relative z-10 w-full rounded-2xl border backdrop-blur-md md:p-10 border-white/40 p-5 shadow-2xl text-center"
                >
                    <p className="text-sm text-white">
                        {stat.label}
                    </p>
                    <h2 className="mt-3 text-2xl font-bold">
                        {stat.value}
                    </h2>
                </div>
            ))}
        </section>
    );
}