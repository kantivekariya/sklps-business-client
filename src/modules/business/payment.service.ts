import api, { userAuthHeader } from "@/services/api-client";
import { API_ENDPOINTS } from "@/services/api-endpoints";

/** Display only. The amount actually charged is set by the server (LISTING_FEE_PAISE). */
export const LISTING_FEE_LABEL = "₹29";

const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

interface OrderResponse {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

interface CheckoutResult {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: "payment.failed", handler: () => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

const loadCheckout = () =>
  new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement("script");
    script.src = CHECKOUT_SRC;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("Could not load the payment window. Check your internet."));
    document.body.appendChild(script);
  });

export type PaymentOutcome = "paid" | "dismissed" | "failed";

export const paymentService = {
  /** Opens Razorpay Checkout for the listing fee and verifies the result with the server. */
  async payListingFee(
    businessId: string,
    prefill: { name?: string; email?: string; contact?: string }
  ): Promise<PaymentOutcome> {
    const { data: order } = await api.post<OrderResponse>(
      API_ENDPOINTS.PAYMENT_ORDER,
      { businessId },
      { headers: userAuthHeader() }
    );
    await loadCheckout();
    const Razorpay = window.Razorpay;
    if (!Razorpay) throw new Error("Payment window is unavailable");

    return new Promise<PaymentOutcome>((resolve, reject) => {
      const checkout = new Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: "SKLPS Business Directory",
        description: "One-time business listing fee",
        prefill,
        theme: { color: "#D81E44" },
        handler: (result: CheckoutResult) => {
          api
            .post(API_ENDPOINTS.PAYMENT_VERIFY, result, { headers: userAuthHeader() })
            .then(() => resolve("paid"))
            .catch(reject);
        },
        modal: { ondismiss: () => resolve("dismissed") },
      });
      checkout.on("payment.failed", () => resolve("failed"));
      checkout.open();
    });
  },
};
