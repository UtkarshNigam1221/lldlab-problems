# Cars and vans

The garage has `compact` and `large` spots.

- A car takes a compact spot, or a large spot when no compact spot is free.
- A van takes a large spot, never a compact one.
- When no spot can take the vehicle, the garage turns it away with `lot full` and nothing changes.
- When a vehicle exits, its spot is free again.

`enter` returns the ticket and the type of spot the vehicle got. The garage and tickets must not mention
specific vehicles or spot types; a design check enforces it.
