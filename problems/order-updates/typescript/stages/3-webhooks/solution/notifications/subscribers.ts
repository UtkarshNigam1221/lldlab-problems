import { emailUpdate, EVERY_EVENT, textUpdate, type Subscriber } from './subscriber';

/** Everything that reacts to order events. A new reaction is a new entry. */
export const SUBSCRIBERS: Subscriber[] = [
  emailUpdate(['placed'], (e) => `Order ${e.order.id} confirmed`),
  textUpdate(['shipped'], (e) => `Order ${e.order.id} is on its way`),
  emailUpdate(['delivered'], (e) => `Order ${e.order.id} delivered`),
  emailUpdate(['cancelled'], (e) => `Order ${e.order.id} cancelled`),
  { channel: 'analytics', events: EVERY_EVENT, notify: (e, ctx) => ctx.analytics.track({ type: e.type, orderId: e.order.id }) },
  { channel: 'loyalty', events: ['delivered'], notify: (e, ctx) => ctx.loyalty.award(e.order.customerId, Math.floor(e.order.total / 100)) },
];
