
"use client";

import { useCheckout } from "./hooks/use-checkout";
import { useCart } from "@/components/cart/cart-provider";
import { useActiveDiscount } from "@/components/cart/use-active-discount";
import CartContent from "@/components/cart/cart-content";
import OrderSuccess from "@/components/order/order-success";

export default function CartPage() {
    const checkout = useCheckout();
    const { total } = useCart();
    const { discount, loading: discountLoading } =
        useActiveDiscount();

    const percentage =
        discount && [5, 10].includes(discount.percentage)
            ? discount.percentage
            : 0;

    const discountAmount = Math.floor(
        (total * percentage) / 100,
    );

    const finalTotal = total - discountAmount;

    if (checkout.orderId) {
        return (
            <OrderSuccess
                orderId={checkout.orderId}
                paying={checkout.paying}
                error={checkout.error}
                onPay={checkout.payOrder}
            />
        );
    }

    return (
        <CartContent
            placing={checkout.placing}
            error={checkout.error}
            discountLoading={discountLoading}
            percentage={percentage}
            discountAmount={discountAmount}
            finalTotal={finalTotal}
            onCheckout={() =>
                checkout.placeOrder({
                    expectedTotal: finalTotal,
                    expectedDiscountId:
                        percentage > 0 ? discount!.id : null,
                })
            }
        />
    );
}
