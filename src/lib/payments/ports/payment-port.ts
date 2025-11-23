export interface PaymentCustomer {
  id: string;
  email: string;
  name: string | null;
  externalId: string; // ID no provider (Stripe, PagarMe, etc)
}

export interface PaymentPlan {
  id: string;
  name: string;
  description: string | null;
  priceInCents: number;
  currency: string;
  interval: "month" | "year";
  externalId: string;
}

export interface PaymentSubscription {
  id: string;
  customerId: string;
  planId: string;
  status: "active" | "canceled" | "past_due" | "trialing" | "paused";
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  externalId: string;
}

export interface CreateCustomerInput {
  email: string;
  name?: string;
  userId: string;
}

export interface CreateSubscriptionInput {
  customerId: string;
  planExternalId: string;
  successUrl: string;
  cancelUrl: string;
}

export interface CreateCheckoutInput {
  customerId: string;
  planExternalId: string;
  successUrl: string;
  cancelUrl: string;
}

export interface CheckoutSession {
  id: string;
  url: string;
}

export interface WebhookEvent {
  type: string;
  data: Record<string, unknown>;
}

export interface PaymentPort {
  // Customers
  createCustomer(input: CreateCustomerInput): Promise<PaymentCustomer>;
  getCustomer(externalId: string): Promise<PaymentCustomer | null>;
  getCustomerByEmail(email: string): Promise<PaymentCustomer | null>;

  // Subscriptions
  createCheckoutSession(input: CreateCheckoutInput): Promise<CheckoutSession>;
  getSubscription(externalId: string): Promise<PaymentSubscription | null>;
  cancelSubscription(externalId: string): Promise<PaymentSubscription>;
  resumeSubscription(externalId: string): Promise<PaymentSubscription>;

  // Plans
  listPlans(): Promise<PaymentPlan[]>;
  getPlan(externalId: string): Promise<PaymentPlan | null>;

  // Webhooks
  parseWebhookEvent(payload: string, signature: string): Promise<WebhookEvent>;

  // Portal
  createCustomerPortalSession(
    customerId: string,
    returnUrl: string
  ): Promise<{ url: string }>;
}
