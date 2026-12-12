# Design review: Parking Garage

## The reference design

    garage ──▶ lot.park(vehicle) ──▶ first rule that accepts it and has a free spot
                                       │
                                       ▼
                     SPOT_RULES: [ ev, motorcycle, compact, large ]
                     each { type, accepts(vehicle, free) }

- **One interface, many spot types (Strategy).** Every spot type answers one question: *may this vehicle
  park here right now?* (`accepts`). `compact`, `large`, `motorcycle` and `ev` are values of that interface.
- **Preference is an order, not a branch per vehicle.** The rules are listed most specialised first. A
  vehicle takes the first type that accepts it and has room, so a motorcycle walks motorcycle, compact,
  large, and an electric car walks ev, compact, large, without either being written down as a special case.
- **The lot owns the mechanism.** Counting free spots, taking one and giving it back are written once in
  `lot/lot`; across all three parts that file didn't change. Only the rule list did.
- **The garage knows nothing about vehicles.** That's why `garage/` and `tickets/` could be frozen from
  part 2 without blocking anything, and why the design check holds.

## What a hard-coded part 1 cost

A part-1 lot with `if (kind === 'car') { compact, else large } else if (kind === 'van') { large }` works. In
part 2 every vehicle branch gains its own fallback list, and electric cars need a branch inside the car
branch. In part 3 the van hold-back has to be repeated in every branch that can reach a large spot (cars,
electric cars, motorcycles), and electric vans need yet another branch. Each new spot type touches every
vehicle, and each new rule about a spot type is copied into every vehicle that can use it.

Putting that logic in the garage instead (it's the file that calls the lot, and it's editable in part 1)
fails the design check, and from part 2 the garage is frozen, so it can't grow with the roadmap.

## Alternatives

| Design | When it wins | Cost here |
|---|---|---|
| **Table per vehicle** (`car: ['compact', 'large']`, `van: ['large']`) | Preferences differ per vehicle and nothing depends on the lot's state | Electric is a second axis (electric car, electric van); the van hold-back lives outside the table |
| **Spot objects** (every spot is an object with an id, level and type) | The garage needs spot numbers, levels, or nearest-to-the-lift assignment | More state for the same answers; counts were enough for this roadmap |
| **Chain of responsibility** (each spot type passes the vehicle on to the next) | Steps that can stop the chain or need side effects | Same order as the rule list, but the order is spread across links instead of visible in one place |

The rule-list design holds up while each rule can decide alone. If operations starts asking for rules that
compare spot types (keep compact spots for cars when more than half the motorcycles are in), the lot will
need a view of the whole garage passed to every rule, not just one count.
