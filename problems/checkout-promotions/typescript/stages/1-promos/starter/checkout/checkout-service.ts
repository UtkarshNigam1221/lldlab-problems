import { CartRepo, type Item } from '../cart/cart';
import { CustomerRepo, type Tier } from '../customers/customer-repo';
import { OrderRepo, type Receipt } from '../orders/order-repo';
import { priceCart } from '../promotions/index';

/** Prices and records orders. Which promotions exist is entirely priceCart's business. */
export class CheckoutService {
  constructor(
    private readonly carts: CartRepo,
    private readonly customers: CustomerRepo,
    private readonly orders: OrderRepo,
    private readonly now: () => Date,
  ) {}

  checkout(cartId: string, codes: string[], customerId: string): Receipt {
    const priced = priceCart({ cart: this.carts.get(cartId), codes: [...codes], customer: this.customers.get(customerId), now: this.now() });
    const receipt: Receipt = { cartId, customerId, ...priced };
    this.orders.save(receipt);
    return receipt;
  }
}

/** The shop as the rest of the system (and the tests) use it. */
export function createCheckout({ now = () => new Date() }: { now?: () => Date } = {}) {
  const carts = new CartRepo();
  const customers = new CustomerRepo();
  const orders = new OrderRepo();
  const service = new CheckoutService(carts, customers, orders, now);
  return {
    addItem: (cartId: string, item: Item) => carts.get(cartId).add(item),
    addCustomer: (id: string, tier: Tier) => customers.add(id, tier),
    checkout: (cartId: string, codes: string[], customerId = 'guest') => service.checkout(cartId, codes, customerId),
    orders: () => orders.all(),
  };
}
