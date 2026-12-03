export interface Item {
  sku: string;
  name: string;
  /** Unit price in cents. */
  price: number;
  qty: number;
}

/** A shopping cart. Adding a sku twice adds to its quantity. */
export class Cart {
  private readonly lines = new Map<string, Item>();

  add(item: Item): void {
    const line = this.lines.get(item.sku);
    if (line) line.qty += item.qty;
    else this.lines.set(item.sku, { ...item });
  }

  items(): Item[] {
    return [...this.lines.values()].map((i) => ({ ...i }));
  }

  subtotal(): number {
    return this.items().reduce((t, i) => t + i.price * i.qty, 0);
  }
}

export class CartRepo {
  private readonly carts = new Map<string, Cart>();

  get(id: string): Cart {
    let cart = this.carts.get(id);
    if (!cart) {
      cart = new Cart();
      this.carts.set(id, cart);
    }
    return cart;
  }
}
