"use client";

import { useSalesReport } from "../hooks/use-sales-report";
import PeriodFilter from "@/components/report/period-filter";
import SalesStats from "@/components/report/sales-stats";
import RevenueChart from "@/components/report/revenue-chart";
import ExportReport from "@/components/report/export-report";
import OrdersManager from "../orders/order-manager";

export default function SalesReportPage() {
    const { period, setPeriod, report, error, refresh } =
        useSalesReport();

    return (
        <div>
            <OrdersManager />
            <div className="w-full space-y-8 text-[#3b2922]">
                <PeriodFilter
                    period={period}
                    onChange={setPeriod}
                    onRefresh={refresh}
                />

                <div className="flex justify-end">
                    <ExportReport report={report} />
                </div>

                {error && <p className="text-red-600">{error}</p>}

                {report && !error && (
                    <>
                        <SalesStats report={report} />
                        <RevenueChart report={report} />
                    </>
                )}
            </div>
        </div>
    );
}