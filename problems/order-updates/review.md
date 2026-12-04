# Design review: Order Updates

## The reference design

    order service ──▶ onOrderEvent(event, ctx) ──▶ for each subscriber that wants event.type:
                                                     try notify(event, ctx), else record a Failure
                                │
                                ▼
          SUBSCRIBERS + one per registered webhook: Subscriber { channel, events, notify(event, ctx) }

- **The order service is the subject; it only reports what changed (Observer).** It saves the order, then hands
  the event to `onOrderEvent`. It doesn't know that emails, texts, points or webhooks exist, which is why it could be
  frozen from part 2 without blocking anything.
- **Every reaction is a subscriber.** The confirmation email, the shipping text, analytics, loyalty points and each
  merchant webhook answer the same question: *what do I do when this happens?* Each says which events it wants
  (`events`) and knows its own channel. Adding a reaction is adding an entry to `SUBSCRIBERS`.
- **Rules about one reaction live in that reaction.** The SMS opt-out and quiet hours are the text update's
  business, in `canText`; nothing else changed when they arrived.
- **Rules about all reactions live in the loop, once.** "A failure doesn't stop the others" is one `try` around one
  `notify` call, and it covers subscribers that didn't exist when it was written.
- **Runtime observers go through the same loop.** Merchants add and remove webhooks while the shop runs, so the
  dispatcher builds one subscriber per registered webhook for each event. They get filtering and failure isolation
  for free, and `webhook:wh1` failing doesn't touch `wh2`.

## What a hard-coded part 1 cost

A part-1 solution with `switch (event.type) { case 'placed': mailer.send(…); analytics.track(…); … }` works. In
part 2 each call in each case needs its own `try`/`catch` and failure record, the opt-out check goes inside the
`shipped` case, and loyalty is one more call in `delivered`. In part 3 every case gains a loop over webhooks with
its own `try` and a type filter, and the quiet-hours rule joins the opt-out check. Every new reaction, and every new
rule about how reactions run, edits the same function; forgetting a `try` in one branch lets one failing channel
take down the rest.

Putting the calls in the order service itself is worse: it fails the part-1 design check, and from part 2 the
order service is frozen, so nothing new could be added at all.

## Alternatives

| Design | When it wins | Cost here |
|---|---|---|
| **Event bus with `subscribe(type, handler)`** (subscribers register themselves at startup) | Many modules, owned by different teams, each adding its own handlers | Needs a registration step and a place to run it; with one team and one list, the list is simpler to read |
| **Outbox / message queue** (save events, deliver them asynchronously with retries) | Channels are slow or flaky in production; delivery must survive restarts | More moving parts (storage, workers, retries); the subscriber split is still needed behind the queue |
| **Rule table** (`{ event: 'shipped', channel: 'sms', template: … }`) | Product edits messages and channels without a deploy | Fits customer messages well, but points and webhooks aren't messages and become special types anyway |
| **Mediator** (one object coordinating channels: "text, or else email") | Reactions depend on each other's results | Here the reactions are independent; a mediator would pull the opt-out rule back into a central place |

Observer with a static subscriber list holds up well while reactions are independent and run in-process. When
delivery needs retries or channels slow the order service down, keep the subscribers and put an outbox in front of
them.
