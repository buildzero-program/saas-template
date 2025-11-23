import { stubPaymentAdapter } from "./adapters/stub-adapter";
import type { PaymentPort } from "./ports/payment-port";

export type {
  PaymentPort,
  PaymentCustomer,
  PaymentPlan,
  PaymentSubscription,
  CreateCustomerInput,
  CreateCheckoutInput,
  CheckoutSession,
  WebhookEvent,
} from "./ports/payment-port";

// Payment instance
// To switch providers, import and use a different adapter:
// - import { stripePaymentAdapter } from "./adapters/stripe-adapter";
// - import { pagarmePaymentAdapter } from "./adapters/pagarme-adapter";
// - import { asaasPaymentAdapter } from "./adapters/asaas-adapter";
export const payments: PaymentPort = stubPaymentAdapter;

// Re-export adapters
export { stubPaymentAdapter } from "./adapters/stub-adapter";
