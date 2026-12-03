import type { AnalyticsTracker } from '../analytics/tracker';
import type { Customer } from '../customers/customer-repo';
import type { LoyaltyLedger } from '../loyalty/ledger';
import type { HttpClient } from '../messaging/http-client';
import type { Mailer } from '../messaging/mailer';
import type { SmsGateway } from '../messaging/sms-gateway';
import type { Order, OrderStatus } from '../orders/order-repo';
import type { WebhookRepo } from '../webhooks/webhook-repo';

/** Something that happened to an order. The type is the order's new status. */
export interface OrderEvent {
  type: OrderStatus;
  /** The order after the change. */
  order: Order;
}

/** What the order service passes with every event. */
export interface EventContext {
  /** The order's customer. */
  customer: Customer;
  now: Date;
  mailer: Mailer;
  sms: SmsGateway;
  http: HttpClient;
  analytics: AnalyticsTracker;
  loyalty: LoyaltyLedger;
  webhooks: WebhookRepo;
}

/** Something that should have happened after an event but didn't. The order change itself stands. */
export interface Failure {
  orderId: string;
  type: OrderStatus;
  channel: string;
  error: string;
}
