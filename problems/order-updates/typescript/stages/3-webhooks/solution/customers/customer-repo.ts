export interface Contact {
  email: string;
  phone?: string;
  /** The customer asked not to get text messages. */
  smsOptOut?: boolean;
}

export interface Customer {
  id: string;
  email: string;
  phone?: string;
  smsOptOut: boolean;
}

export class CustomerRepo {
  private readonly customers = new Map<string, Customer>();

  add(id: string, contact: Contact): void {
    this.customers.set(id, { id, email: contact.email, phone: contact.phone, smsOptOut: contact.smsOptOut ?? false });
  }

  get(id: string): Customer {
    const customer = this.customers.get(id);
    if (!customer) throw new Error(`No customer ${id}`);
    return { ...customer };
  }
}
