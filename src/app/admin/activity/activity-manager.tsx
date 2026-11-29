"use client";

import { ActivityHeader } from "@/components/activity/activity-header";
import { WeekNavigation } from "@/components/activity/week-navigation";
import { ActivityStats } from "@/components/activity/activity-stats";
import { CustomerList } from "@/components/activity/customer-list";
import { useWeeklyActivity } from "./hooks/use-weekly-activity";
import { useState } from "react";
import { CustomerSearch } from "@/components/activity/customer-search";

export default function ActivityManager() {
    const { week, data, error, changeWeek, refresh } = useWeeklyActivity();
    const [search, setSearch] = useState("");
    const customers = data?.customers ?? [];
    const filteredCustomers = customers.filter((customer) => {
        const query = search.trim().toLowerCase();

        return (
            customer.name.toLowerCase().includes(query) ||
            customer.phone.includes(query)
        )
    })

    return (
        <div className="mx-auto max-w-6xl space-y-7">
            <ActivityHeader />

            <WeekNavigation
                week={week}
                onChange={changeWeek}
                onRefresh={refresh}
            />

            <CustomerSearch
                search={search}
                onSearch={setSearch}
            />

            {error && <p className="text-red-600">{error}</p>}

            {!data && !error && <p>Loading purchases...</p>}

            {data && (
                <>
                    <ActivityStats customers={data.customers} />
                    <CustomerList customers={filteredCustomers} />
                </>
            )}
        </div>
    );
}