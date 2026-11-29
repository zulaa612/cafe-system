import type { CustomerHistory } from "@/app/admin/activity/types";
import { CustomerPreferences } from "./customer-preferences";

const money = (value: number) =>
  `${value.toLocaleString("mn-MN")}₮`;

export function CustomerCard({
  customer,
}: {
  customer: CustomerHistory;
}) {
  const totalSpent = customer.orders.reduce(
    (sum, order) => sum + order.totalAmount,
    0,
  );
  return (
    <details className="relative z-10 w-full rounded-2xl border backdrop-blur-md md:p-10 border-white/40 p-5 shadow-2xl">
      <summary className="cursor-pointer font-semibold">
        {customer.name}

        <span className="ml-3 text-sm text-white">
          {customer.orders.length} orders
        </span>

        <span className="ml-3 text-sm text-white">
          {money(totalSpent)}
        </span>
      </summary>

      <p className="mt-2 text-sm text-white">{customer.phone}</p>

      <div className="relative z-10 w-full rounded-2xl border backdrop-blur-md md:p-10 border-white/40 p-5 shadow-2xl text-center">
        <CustomerPreferences customer={customer} />
      </div>

      <div className="mt-5 space-y-4">
        {customer.orders.map((order) => (
          <div key={order.id} className="relative z-10 w-full rounded-2xl border backdrop-blur-md md:p-10 border-white/40 p-5 shadow-2xl">
            <div className="flex justify-between">
              <p className="font-medium">
                {new Date(order.createdAt).toLocaleString("mn-MN", {
                  timeZone: "Asia/Ulaanbaatar",
                  month: "2-digit",
                  day: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                })}
              </p>
              <span>{order.paymentStatus}</span>
            </div>

            {order.items.map((item, index) => (
              <div
                key={index}
                className="mt-2 flex justify-between text-sm"
              >
                <span>{item.productName} × {item.quantity}</span>
                <span>{money(item.subtotal)}</span>
              </div>
            ))}

            <p className="mt-3 text-right font-bold">
              {money(order.totalAmount)}
            </p>
          </div>
        ))}
      </div>
    </details>
  );
}