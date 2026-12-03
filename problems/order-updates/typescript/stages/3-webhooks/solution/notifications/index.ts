import type { EventContext, Failure, OrderEvent } from './models';
import { webhook } from './subscriber';
import { SUBSCRIBERS } from './subscribers';

/** Tells every subscriber that wants this event about it. One that fails doesn't stop the rest. */
export function onOrderEvent(event: OrderEvent, ctx: EventContext): Failure[] {
  const failures: Failure[] = [];
  for (const s of [...SUBSCRIBERS, ...ctx.webhooks.all().map(webhook)]) {
    if (!s.events.includes(event.type)) continue;
    try {
      s.notify(event, ctx);
    } catch (e) {
      failures.push({ orderId: event.order.id, type: event.type, channel: s.channel, error: e instanceof Error ? e.message : String(e) });
    }
  }
  return failures;
}
