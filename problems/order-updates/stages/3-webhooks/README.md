# Webhooks and quiet hours

From this part, `webhooks/` is frozen as well.

- Merchants register webhooks with `addWebhook(url, types)` and remove them with `removeWebhook(id)`; the ids are
  `wh1`, `wh2`, … For each event whose type is in a webhook's `types`, post `{ type, orderId }` to its `url`.
  Webhooks are called in the order they were added. A webhook that fails (the HTTP client only allows `https://`) is
  a failure with channel `webhook:<id>`, and the other webhooks and updates still go out.
- Quiet hours: no text messages from 21:00 to 08:00 UTC (21:00 is quiet, 08:00 isn't). An update that would be
  texted then is emailed instead, as for an opt-out.
