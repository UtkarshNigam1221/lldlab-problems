# Add-ons that stack

An order names a base drink and any add-ons, in the order the customer asked for them. `order` returns the
description and the price in cents. Add-ons stack in any order and on any base drink:

| Add-on | Description adds | Price |
|---|---|---|
| `extra-shot` | `Extra Shot` | 80 |
| `oat-milk` | `Oat Milk` | 60 |
| `vanilla-syrup` | `Vanilla Syrup` | 50 |

Plain base drinks (regular size in this part):

| Base | Description | Price |
|---|---|---|
| `espresso` | `Espresso` | 250 |
| `latte` | `Latte` | 400 |
| `cappuccino` | `Cappuccino` | 450 |

So a regular latte with `oat-milk`, then `extra-shot`, is `Latte, Oat Milk, Extra Shot` at 540. The same
add-on twice stacks twice: two extra shots add their price and their label twice. An unknown add-on is
rejected with `unknown add-on: <name>` and an unknown base drink with `unknown drink: <name>`.

The cafe and the plain base drink must not mention specific add-ons; a design check enforces it.
