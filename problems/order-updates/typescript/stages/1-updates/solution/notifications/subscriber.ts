import type { OrderStatus } from '../orders/order-repo';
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

export function textUpdate(events: OrderStatus[], message: Message): Subscriber {
  return { channel: 'sms', events, notify: (e, ctx) => ctx.sms.send(ctx.customer.phone, message(e)) };
}
