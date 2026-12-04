export interface TextMessage {
  to: string;
  text: string;
}

/** Sends text messages. This one keeps what it sent instead. */
export class SmsGateway {
  private readonly outbox: TextMessage[] = [];

  send(to: string | undefined, text: string): void {
    if (!to) throw new Error('No phone number');
    this.outbox.push({ to, text });
  }

  sent(): TextMessage[] {
    return this.outbox.map((t) => ({ ...t }));
  }
}
