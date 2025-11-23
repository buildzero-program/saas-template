/**
 * Example Stripe adapter implementation
 *
 * To use this adapter:
 * 1. Install Stripe: npm install stripe
 * 2. Rename this file to stripe-adapter.ts
 * 3. Add STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET to your .env
 * 4. Update src/lib/payments/index.ts to use this adapter
 */

// import Stripe from "stripe";
// import type {
//   PaymentPort,
//   PaymentCustomer,
//   PaymentPlan,
//   PaymentSubscription,
//   CreateCustomerInput,
//   CreateCheckoutInput,
//   CheckoutSession,
//   WebhookEvent,
// } from "../ports/payment-port";

// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
//   apiVersion: "2024-11-20.acacia",
// });

// export class StripePaymentAdapter implements PaymentPort {
//   async createCustomer(input: CreateCustomerInput): Promise<PaymentCustomer> {
//     const customer = await stripe.customers.create({
//       email: input.email,
//       name: input.name,
//       metadata: { userId: input.userId },
//     });

//     return {
//       id: customer.id,
//       email: customer.email!,
//       name: customer.name,
//       externalId: customer.id,
//     };
//   }

//   async getCustomer(externalId: string): Promise<PaymentCustomer | null> {
//     try {
//       const customer = await stripe.customers.retrieve(externalId);
//       if (customer.deleted) return null;

//       return {
//         id: customer.id,
//         email: customer.email!,
//         name: customer.name,
//         externalId: customer.id,
//       };
//     } catch {
//       return null;
//     }
//   }

//   async getCustomerByEmail(email: string): Promise<PaymentCustomer | null> {
//     const customers = await stripe.customers.list({ email, limit: 1 });
//     const customer = customers.data[0];
//     if (!customer) return null;

//     return {
//       id: customer.id,
//       email: customer.email!,
//       name: customer.name,
//       externalId: customer.id,
//     };
//   }

//   async createCheckoutSession(input: CreateCheckoutInput): Promise<CheckoutSession> {
//     const session = await stripe.checkout.sessions.create({
//       customer: input.customerId,
//       mode: "subscription",
//       line_items: [{ price: input.planExternalId, quantity: 1 }],
//       success_url: input.successUrl,
//       cancel_url: input.cancelUrl,
//     });

//     return {
//       id: session.id,
//       url: session.url!,
//     };
//   }

//   async getSubscription(externalId: string): Promise<PaymentSubscription | null> {
//     try {
//       const sub = await stripe.subscriptions.retrieve(externalId);

//       return {
//         id: sub.id,
//         customerId: sub.customer as string,
//         planId: sub.items.data[0]?.price.id ?? "",
//         status: this.mapStatus(sub.status),
//         currentPeriodStart: new Date(sub.current_period_start * 1000),
//         currentPeriodEnd: new Date(sub.current_period_end * 1000),
//         cancelAtPeriodEnd: sub.cancel_at_period_end,
//         externalId: sub.id,
//       };
//     } catch {
//       return null;
//     }
//   }

//   async cancelSubscription(externalId: string): Promise<PaymentSubscription> {
//     const sub = await stripe.subscriptions.update(externalId, {
//       cancel_at_period_end: true,
//     });

//     return {
//       id: sub.id,
//       customerId: sub.customer as string,
//       planId: sub.items.data[0]?.price.id ?? "",
//       status: this.mapStatus(sub.status),
//       currentPeriodStart: new Date(sub.current_period_start * 1000),
//       currentPeriodEnd: new Date(sub.current_period_end * 1000),
//       cancelAtPeriodEnd: sub.cancel_at_period_end,
//       externalId: sub.id,
//     };
//   }

//   async resumeSubscription(externalId: string): Promise<PaymentSubscription> {
//     const sub = await stripe.subscriptions.update(externalId, {
//       cancel_at_period_end: false,
//     });

//     return {
//       id: sub.id,
//       customerId: sub.customer as string,
//       planId: sub.items.data[0]?.price.id ?? "",
//       status: this.mapStatus(sub.status),
//       currentPeriodStart: new Date(sub.current_period_start * 1000),
//       currentPeriodEnd: new Date(sub.current_period_end * 1000),
//       cancelAtPeriodEnd: sub.cancel_at_period_end,
//       externalId: sub.id,
//     };
//   }

//   async listPlans(): Promise<PaymentPlan[]> {
//     const prices = await stripe.prices.list({
//       active: true,
//       type: "recurring",
//       expand: ["data.product"],
//     });

//     return prices.data.map((price) => {
//       const product = price.product as Stripe.Product;
//       return {
//         id: price.id,
//         name: product.name,
//         description: product.description,
//         priceInCents: price.unit_amount ?? 0,
//         currency: price.currency.toUpperCase(),
//         interval: price.recurring?.interval === "year" ? "year" : "month",
//         externalId: price.id,
//       };
//     });
//   }

//   async getPlan(externalId: string): Promise<PaymentPlan | null> {
//     try {
//       const price = await stripe.prices.retrieve(externalId, {
//         expand: ["product"],
//       });
//       const product = price.product as Stripe.Product;

//       return {
//         id: price.id,
//         name: product.name,
//         description: product.description,
//         priceInCents: price.unit_amount ?? 0,
//         currency: price.currency.toUpperCase(),
//         interval: price.recurring?.interval === "year" ? "year" : "month",
//         externalId: price.id,
//       };
//     } catch {
//       return null;
//     }
//   }

//   async parseWebhookEvent(payload: string, signature: string): Promise<WebhookEvent> {
//     const event = stripe.webhooks.constructEvent(
//       payload,
//       signature,
//       process.env.STRIPE_WEBHOOK_SECRET!
//     );

//     return {
//       type: event.type,
//       data: event.data.object as Record<string, unknown>,
//     };
//   }

//   async createCustomerPortalSession(
//     customerId: string,
//     returnUrl: string
//   ): Promise<{ url: string }> {
//     const session = await stripe.billingPortal.sessions.create({
//       customer: customerId,
//       return_url: returnUrl,
//     });

//     return { url: session.url };
//   }

//   private mapStatus(
//     status: Stripe.Subscription.Status
//   ): PaymentSubscription["status"] {
//     switch (status) {
//       case "active":
//         return "active";
//       case "canceled":
//         return "canceled";
//       case "past_due":
//         return "past_due";
//       case "trialing":
//         return "trialing";
//       case "paused":
//         return "paused";
//       default:
//         return "active";
//     }
//   }
// }

// export const stripePaymentAdapter = new StripePaymentAdapter();
