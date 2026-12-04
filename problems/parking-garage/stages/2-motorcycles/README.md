# Motorcycles and chargers

From this part, `garage/` and `tickets/` are frozen.

- The garage gets `motorcycle` spots. A motorcycle takes a motorcycle spot, then a compact one, then a large
  one, in that order. Cars and vans never take motorcycle spots.
- It also gets charging spots (`ev`). An electric car takes a charging spot first; when none is free, it
  parks like any other car. No other vehicle takes a charging spot, electric motorcycles included.
