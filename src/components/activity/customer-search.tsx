"use client";

import { Search } from "lucide-react";

type Props = {
    search: string;
    onSearch: (value: string) => void;
};

export function CustomerSearch({ search, onSearch }: Props) {
    return (
        <div className="relative">
            <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
                type="search"
                value={search}
                onChange={(e) => onSearch(e.target.value)}
                placeholder="Search by name or phone number..."
                className="relative z-10 w-full rounded-2xl border backdrop-blur-md md:p-10 border-white/40 p-5 shadow-2xl"
            />
        </div>
    );
}