"use client";

import dynamic from "next/dynamic";

const UserButton = dynamic(
    () =>
        import("@clerk/nextjs").then(
            (mod) => mod.UserButton,
        ),
    {
        ssr: false,
        loading: () => (
            <div className="h-12 w-12 rounded-full bg-white/20" />
        ),
    },
);

export default function ClientUserButton() {
    return (
        <UserButton
            appearance={{
                elements: {
                    avatarBox: "h-12 w-12",
                },
            }}
        />
    );
}