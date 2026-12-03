import type { EventContext, Failure, OrderEvent } from './models';
import { SUBSCRIBERS } from './subscribers';

/** Tells every subscriber that wants this event about it. */
export function onOrderEvent(event: OrderEvent, ctx: EventContext): Failure[] {
  for (const s of SUBSCRIBERS) if (s.events.includes(event.type)) s.notify(event, ctx);
  return [];
}
