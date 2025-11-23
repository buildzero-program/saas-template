import type {
  PaymentPort,
  PaymentCustomer,
  PaymentPlan,
  PaymentSubscription,
  CreateCustomerInput,
  CreateCheckoutInput,
  CheckoutSession,
  WebhookEvent,
} from "../ports/payment-port";

/**
 * Stub adapter for development/testing
 * Replace with a real adapter (Stripe, PagarMe, Asaas) in production
 */
export class StubPaymentAdapter implements PaymentPort {
  private customers: Map<string, PaymentCustomer> = new Map();
  private subscriptions: Map<string, PaymentSubscription> = new Map();

  private plans: PaymentPlan[] = [
    {
      id: "plan_free",
      name: "Free",
      description: "Para começar",
      priceInCents: 0,
      currency: "BRL",
      interval: "month",
      externalId: "plan_free",
    },
    {
      id: "plan_pro",
      name: "Pro",
      description: "Para profissionais",
      priceInCents: 4900,
      currency: "BRL",
      interval: "month",
      externalId: "plan_pro",
    },
    {
      id: "plan_enterprise",
      name: "Enterprise",
      description: "Para empresas",
      priceInCents: 19900,
      currency: "BRL",
      interval: "month",
      externalId: "plan_enterprise",
    },
  ];

  async createCustomer(input: CreateCustomerInput): Promise<PaymentCustomer> {
    const customer: PaymentCustomer = {
      id: `cus_${Date.now()}`,
      email: input.email,
      name: input.name ?? null,
      externalId: `cus_${Date.now()}`,
    };
    this.customers.set(customer.externalId, customer);
    return customer;
  }

  async getCustomer(externalId: string): Promise<PaymentCustomer | null> {
    return this.customers.get(externalId) ?? null;
  }

  async getCustomerByEmail(email: string): Promise<PaymentCustomer | null> {
    for (const customer of this.customers.values()) {
      if (customer.email === email) {
        return customer;
      }
    }
    return null;
  }

  async createCheckoutSession(
    input: CreateCheckoutInput
  ): Promise<CheckoutSession> {
    // In a real adapter, this would create a checkout session with the payment provider
    return {
      id: `cs_${Date.now()}`,
      url: input.successUrl,
    };
  }

  async getSubscription(
    externalId: string
  ): Promise<PaymentSubscription | null> {
    return this.subscriptions.get(externalId) ?? null;
  }

  async cancelSubscription(externalId: string): Promise<PaymentSubscription> {
    const subscription = this.subscriptions.get(externalId);
    if (!subscription) {
      throw new Error("Subscription not found");
    }
    subscription.cancelAtPeriodEnd = true;
    return subscription;
  }

  async resumeSubscription(externalId: string): Promise<PaymentSubscription> {
    const subscription = this.subscriptions.get(externalId);
    if (!subscription) {
      throw new Error("Subscription not found");
    }
    subscription.cancelAtPeriodEnd = false;
    return subscription;
  }

  async listPlans(): Promise<PaymentPlan[]> {
    return this.plans;
  }

  async getPlan(externalId: string): Promise<PaymentPlan | null> {
    return this.plans.find((p) => p.externalId === externalId) ?? null;
  }

  async parseWebhookEvent(
    _payload: string,
    _signature: string
  ): Promise<WebhookEvent> {
    // Stub implementation
    return {
      type: "stub.event",
      data: {},
    };
  }

  async createCustomerPortalSession(
    _customerId: string,
    returnUrl: string
  ): Promise<{ url: string }> {
    return { url: returnUrl };
  }
}

export const stubPaymentAdapter = new StubPaymentAdapter();
