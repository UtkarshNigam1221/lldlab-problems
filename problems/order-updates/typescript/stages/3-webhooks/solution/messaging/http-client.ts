export interface Post {
  url: string;
  body: Record<string, string>;
}

/** Makes outgoing HTTP calls. This one keeps what it posted instead. */
export class HttpClient {
  private readonly log: Post[] = [];

  post(url: string, body: Record<string, string>): void {
    if (!url.startsWith('https://')) throw new Error('Only https URLs are allowed');
    this.log.push({ url, body: { ...body } });
  }

  sent(): Post[] {
    return this.log.map((p) => ({ url: p.url, body: { ...p.body } }));
  }
}
