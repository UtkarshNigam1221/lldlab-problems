export interface TrackedEvent {
  type: string;
  orderId: string;
}

/** The analytics pipeline's client. */
export class AnalyticsTracker {
  private readonly events: TrackedEvent[] = [];

  track(event: TrackedEvent): void {
    this.events.push({ ...event });
  }

  all(): TrackedEvent[] {
    return this.events.map((e) => ({ ...e }));
  }
}
