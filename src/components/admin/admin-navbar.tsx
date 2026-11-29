"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import {
    Coffee,
    Package,
    ClipboardList,
    ChartNoAxesCombined,
    Users,
} from "lucide-react";

const links = [
    {
        name: "Products",
        href: "/admin/products",
        icon: Package,
    },
    {
        name: "Orders",
        href: "/admin/orders",
        icon: ClipboardList,
    },
    {
        name: "Sales Reports",
        href: "/admin/reports",
        icon: ChartNoAxesCombined,
    },
    {
        name: "Customer History",
        href: "/admin/activity",
        icon: Users,
    },
];

export function AdminNavbar() {
    const pathname = usePathname();

    return (
        <header className="border-b border-[#e9dfd4] bg-white">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
                <Link
                    href="/admin/products"
                    className="flex items-center gap-2 font-bold text-[#6d4936]"
                >
                    <Coffee size={24} />
                    <span>Pinecone Admin</span>
                </Link>

                <UserButton />
            </div>

            <nav className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-6 pb-4">
                {links.map((link) => {
                    const Icon = link.icon;

                    const active =
                        pathname === link.href ||
                        pathname.startsWith(`${link.href}/`);

                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${active
                                    ? "bg-[#6d4936] text-white"
                                    : "text-[#6d4936] hover:bg-[#f4ede7]"
                                }`}
                        >
                            <Icon size={17} />
                            {link.name}
                        </Link>
                    );
                })}
            </nav>
        </header>
    );
}