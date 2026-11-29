"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
    { label: "Orders", href: "/admin/orders" },
    { label: "Sales Reports", href: "/admin/reports" },
    { label: "Customer History", href: "/admin/activity" },
];

export function OrdersTabs() {
    const pathname = usePathname();

    return (
        <nav className="flex flex-wrap gap-3">
            {tabs.map((tab) => {
                const active = pathname === tab.href;

                return (
                    <Link
                        key={tab.href}
                        href={tab.href}
                        className={`rounded-xl px-5 py-3 text-sm font-medium transition ${active
                                ? "bg-white text-[#51250f]"
                                : "bg-white/10 text-white hover:bg-white/20"
                            }`}
                    >
                        {tab.label}
                    </Link>
                );
            })}
        </nav>
    );
}