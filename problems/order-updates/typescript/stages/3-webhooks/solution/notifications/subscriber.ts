import type { OrderStatus } from '../orders/order-repo';
import type { Webhook } from '../webhooks/webhook-repo';
import type { EventContext, OrderEvent } from './models';

/** One reaction to order events. The order service never sees these; onOrderEvent runs them. */
export interface Subscriber {
  /** Names the reaction in failures. */
  channel: string;
  /** The event types it reacts to. */
  events: OrderStatus[];
  notify(event: OrderEvent, ctx: EventContext): void;
}

export const EVERY_EVENT: OrderStatus[] = ['placed', 'shipped', 'delivered', 'cancelled'];

type Message = (event: OrderEvent) => string;

export function emailUpdate(events: OrderStatus[], message: Message): Subscriber {
  return { channel: 'email', events, notify: (e, ctx) => ctx.mailer.send(ctx.customer.email, message(e)) };
}

/** No texts from 21:00 to 08:00 UTC. */
const quietHours = (now: Date) => now.getUTCHours() >= 21 || now.getUTCHours() < 8;

/** Whether this customer may get a text message now. */
const canText = (ctx: EventContext) => !ctx.customer.smsOptOut && !quietHours(ctx.now);

/** Texts the customer, or emails them the same message when they can't be texted. */
export function textUpdate(events: OrderStatus[], message: Message): Subscriber {
  return {
    channel: 'sms',
    events,
    notify: (e, ctx) => (canText(ctx) ? ctx.sms.send(ctx.customer.phone, message(e)) : ctx.mailer.send(ctx.customer.email, message(e))),
  };
}

/** A merchant's webhook. Merchants add and remove these at runtime, so they're built per event. */
export function webhook(hook: Webhook): Subscriber {
  return { channel: `webhook:${hook.id}`, events: hook.types, notify: (e, ctx) => ctx.http.post(hook.url, { type: e.type, orderId: e.order.id }) };
}
