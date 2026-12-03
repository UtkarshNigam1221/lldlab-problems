# Parking Garage

**Team:** Garage Operations · **Ticket:** PARK-7 · **Reviewer:** the operations lead

Our garage system works: the entry gate calls `enter(vehicle)` and prints a ticket, the exit gate calls
`exit(ticket)`, and the sign at the entrance shows `free(spotType)`. Tickets are numbered and checked in
`tickets/`. What doesn't work is choosing a spot: the garage asks the lot in `lot/` for a spot, and today the
lot never finds one, so every vehicle is turned away with `lot full`.

Operations has a three-part roadmap for spot assignment, below. Read all of it before you start: part 1 is
small, but from part 2 `garage/` and `tickets/` are frozen, so the design you choose in part 1 is the one
you'll extend.

**What you own:** everything in `lot/` except `lot/models.*` (the interface the garage depends on).
**What the tests do:** they only use the garage, the way the gates do.
**Vehicles** are motorcycles, cars and vans, electric or not; **spot types** are `motorcycle`, `compact`,
`large` and `ev`. A garage built without some spot type has none of it.
