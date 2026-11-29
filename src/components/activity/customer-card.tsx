import type { CustomerHistory } from "@/app/admin/activity/types";

const money = (value: number) =>
  `${value.toLocaleString("mn-MN")}₮`;

export function CustomerCard({
  customer,
}: {
  customer: CustomerHistory;
}) {
  return (
    <details className="rounded-2xl bg-white p-5 shadow-sm">
      <summary className="cursor-pointer font-semibold">
        {customer.name}
        <span className="ml-3 text-sm text-gray-500">
          {customer.orders.length} orders
        </span>
      </summary>

      <p className="mt-2 text-sm text-gray-500">{customer.phone}</p>

      <div className="mt-4 space-y-4">
        {customer.orders.map((order) => (
          <div key={order.id} className="rounded-xl bg-[#faf7f2] p-4">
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