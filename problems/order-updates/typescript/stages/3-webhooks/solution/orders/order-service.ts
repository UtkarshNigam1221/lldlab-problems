import { AnalyticsTracker } from '../analytics/tracker';
import { CustomerRepo, type Contact } from '../customers/customer-repo';
import { LoyaltyLedger } from '../loyalty/ledger';
import { HttpClient } from '../messaging/http-client';
import { Mailer } from '../messaging/mailer';
import { SmsGateway } from '../messaging/sms-gateway';
import { onOrderEvent } from '../notifications/index';
import type { EventContext, Failure } from '../notifications/models';
import { WebhookRepo } from '../webhooks/webhook-repo';
import { OrderRepo, type Order, type OrderStatus } from './order-repo';

type Services = Omit<EventContext, 'customer' | 'now'>;

/** The status an order must be in to make each change. */
const FROM: Record<Exclude<OrderStatus, 'placed'>, OrderStatus> = { shipped: 'placed', delivered: 'shipped', cancelled: 'placed' };

/** Runs the order lifecycle. What happens when an order changes is entirely onOrderEvent's business. */
export class OrderService {
  private readonly failed: Failure[] = [];

  constructor(
    private readonly orders: OrderRepo,
    private readonly customers: CustomerRepo,
    private readonly services: Services,
    private readonly now: () => Date,
  ) {}

  place(orderId: string, customerId: string, total: number): Order {
    if (this.orders.has(orderId)) throw new Error(`Order ${orderId} already exists`);
    this.customers.get(customerId); // throws for unknown customers
    return this.change({ id: orderId, customerId, total, status: 'placed' });
  }

  move(orderId: string, to: Exclude<OrderStatus, 'placed'>): Order {
    const order = this.orders.get(orderId);
    if (order.status !== FROM[to]) throw new Error(`Order ${orderId} is ${order.status}; it can't be ${to}`);
    return this.change({ ...order, status: to });
  }

  failures(): Failure[] {
    return this.failed.map((f) => ({ ...f }));
  }

  /** Saves the change, then reports it. The change stands whatever happens after. */
  private change(order: Order): Order {
    this.orders.save(order);
    const ctx: EventContext = { ...this.services, customer: this.customers.get(order.customerId), now: this.now() };
    this.failed.push(...onOrderEvent({ type: order.status, order: { ...order } }, ctx));
    return { ...order };
  }
}

/** The shop as the rest of the system (and the tests) use it. */
export function createShop({ now = () => new Date() }: { now?: () => Date } = {}) {
  const orders = new OrderRepo();
  const customers = new CustomerRepo();
  const services: Services = {
    mailer: new Mailer(),
    sms: new SmsGateway(),
    http: new HttpClient(),
    analytics: new AnalyticsTracker(),
    loyalty: new LoyaltyLedger(),
    webhooks: new WebhookRepo(),
  };
  const service = new OrderService(orders, customers, services, now);
  return {
    addCustomer: (id: string, contact: Contact) => customers.add(id, contact),
    addWebhook: (url: string, types: OrderStatus[]) => services.webhooks.add(url, types),
    removeWebhook: (id: string) => services.webhooks.remove(id),
    placeOrder: (orderId: string, customerId: string, total: number) => service.place(orderId, customerId, total),
    ship: (orderId: string) => service.move(orderId, 'shipped'),
    deliver: (orderId: string) => service.move(orderId, 'delivered'),
    cancel: (orderId: string) => service.move(orderId, 'cancelled'),
    emails: () => services.mailer.sent(),
    texts: () => services.sms.sent(),
    posts: () => services.http.sent(),
    analytics: () => services.analytics.all(),
    points: (customerId: string) => services.loyalty.balance(customerId),
    failures: () => service.failures(),
  };
}
