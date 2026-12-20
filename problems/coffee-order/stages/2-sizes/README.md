# Sizes and seasonal add-ons

From this part, `cafe/` is frozen (`drinks/models.*` and `drinks/base.*` were already read-only).

Sizes: an order may carry `size` of `small`, `regular` or `large`; omitted means `regular`. Size changes
the base drink's price, but never its description:

| Base | Small | Regular | Large |
|---|---|---|---|
| `espresso` | 200 | 250 | 300 |
| `latte` | 350 | 400 | 450 |
| `cappuccino` | 400 | 450 | 500 |

Not every add-on follows the size. Scaled add-ons cost half on a small drink, their usual price on a regular
one, and double on a large one: `extra-shot`, `oat-milk`, and the new seasonal `pumpkin-spice` (70, adds
`Pumpkin Spice`). Flat add-ons cost the same at every size: `vanilla-syrup`, and the new seasonal `cinnamon`
(30, adds `Cinnamon`).

Seasonal add-ons stack, repeat and combine with the others exactly like part 1 add-ons. An unknown size is
rejected with `unknown size: <name>`.
