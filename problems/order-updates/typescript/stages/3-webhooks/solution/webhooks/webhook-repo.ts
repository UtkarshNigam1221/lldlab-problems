import type { OrderStatus } from '../orders/order-repo';

export interface Webhook {
  id: string;
  url: string;
  /** The order events the merchant asked for. */
  types: OrderStatus[];
}

/** Webhooks merchants have registered, in the order they registered them. */
export class WebhookRepo {
  private readonly hooks = new Map<string, Webhook>();
  private next = 1;

  add(url: string, types: OrderStatus[]): string {
    const id = `wh${this.next++}`;
    this.hooks.set(id, { id, url, types: [...types] });
    return id;
  }

  remove(id: string): void {
    this.hooks.delete(id);
  }

  all(): Webhook[] {
    return [...this.hooks.values()].map((h) => ({ ...h, types: [...h.types] }));
  }
}
