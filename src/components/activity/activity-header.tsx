import Link from "next/link";
import { UserButton } from "@clerk/nextjs";

export function ActivityHeader() {
  return (
    <>
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-[#6d4936]">
            PINECONE COFFEE HOUSE / ADMIN
          </p>
          <h1 className="mt-2 text-3xl font-bold">
            Customer Purchase History
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Weekly customer order activity
          </p>
        </div>
        <UserButton />
      </header>

      <nav className="flex flex-wrap gap-5 text-sm">
        <Link href="/admin/products">Products</Link>
        <Link href="/admin/orders">Orders</Link>
        <Link href="/admin/reports">Sales Reports</Link>
      </nav>
    </>
  );
}