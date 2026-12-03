export interface Email {
  to: string;
  text: string;
}

/** Sends email. This one keeps what it sent instead. */
export class Mailer {
  private readonly outbox: Email[] = [];

  send(to: string, text: string): void {
    this.outbox.push({ to, text });
  }

  sent(): Email[] {
    return this.outbox.map((e) => ({ ...e }));
  }
}
