
"use client";

import { useState } from "react";
import { useCheckout } from "./hooks/use-checkout";
import { useCart } from "@/components/cart/cart-provider";
import { useActiveDiscount } from "@/components/cart/use-active-discount";
import CartContent from "@/components/cart/cart-content";
import OrderSuccess from "@/components/order/order-success";

type CustomerType = "student" | "teacher";

export default function CartPage() {
    const checkout = useCheckout();
    const { total } = useCart();

    const { discount, loading: discountLoading } =
        useActiveDiscount();

    const [customerType, setCustomerType] =
        useState<CustomerType>("student");

    const isTeacher = customerType === "teacher";

    const dailyPercentage =
        discount && [5, 10].includes(discount.percentage)
            ? discount.percentage
            : 0;

    const percentage = isTeacher ? 50 : dailyPercentage;

    const discountAmount = Math.floor(
        (total * percentage) / 100
    );

    const finalTotal = total - discountAmount;

    const expectedDiscountId =
        !isTeacher && dailyPercentage > 0
            ? discount!.id
            : null;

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
            discountLoading={!isTeacher && discountLoading}
            customerType={customerType}
            onCustomerTypeChange={setCustomerType}
            percentage={percentage}
            discountAmount={discountAmount}
            finalTotal={finalTotal}
            onCheckout={() =>
                checkout.placeOrder({
                    customerType,
                    expectedTotal: finalTotal,
                    expectedDiscountId,
                })
            }
        />
    );
}
