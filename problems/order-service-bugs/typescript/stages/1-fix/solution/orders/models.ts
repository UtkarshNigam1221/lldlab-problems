export interface Order {
  id: number;
  customer: string;
  /** In cents. */
  amount: number;
  /** placed | cancelled */
  status: string;
}

/** The request can't be done as asked; the router answers 400 with the message. */
export class InvalidRequest extends Error {
  name = 'InvalidRequest';
}

/** There is no such order; the router answers 404. */
export class NotFound extends Error {
  name = 'NotFound';
}
