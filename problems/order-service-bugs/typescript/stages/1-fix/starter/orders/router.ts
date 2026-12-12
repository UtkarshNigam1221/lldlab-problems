import { InvalidRequest, NotFound } from './models';
import type { OrderService } from './service';

/**
 * A tiny HTTP-like router over OrderService: handle(method, path, body) -> [status, body].
 *
 * The mobile app calls these routes. The router translates requests into service calls and
 * errors into status codes: InvalidRequest is a 400, NotFound a 404.
 */
export class Router {
  constructor(private readonly service: OrderService) {}

  handle(method: string, path: string, body?: object): [number, unknown] {
    const parts = path.split('/').filter((p) => p);
    try {
      if (method === 'POST' && parts.length === 1 && parts[0] === 'orders') {
        const { customer, amount } = body as { customer: string; amount: number };
        const order = this.service.place(customer, amount);
        return [201, { id: order.id }];
      }
      if (method === 'GET' && parts.length === 2 && parts[0] === 'orders') {
        const order = this.service.repo.get(orderId(parts[1]));
        return [200, order === undefined ? null : { ...order }];
      }
      if (method === 'POST' && parts.length === 3 && parts[0] === 'orders' && parts[2] === 'cancel') {
        this.service.cancel(orderId(parts[1]));
        return [200, { status: 'cancelled' }];
      }
      if (method === 'GET' && parts.length === 3 && parts[0] === 'customers' && parts[2] === 'revenue') {
        return [200, { revenue: this.service.revenue(parts[1]) }];
      }
    } catch (e) {
      if (e instanceof InvalidRequest) return [400, { error: e.message }];
      if (e instanceof NotFound) return [404, { error: 'not found' }];
      throw e;
    }
    return [404, { error: 'no route' }];
  }
}

function orderId(part: string): number {
  const id = Number(part);
  if (!Number.isInteger(id)) throw new InvalidRequest('invalid order id');
  return id;
}
