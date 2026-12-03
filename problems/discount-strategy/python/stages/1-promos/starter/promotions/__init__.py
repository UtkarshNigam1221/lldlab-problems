from .models import PricedCart


# Checkout calls this for every order. Design the promotions behind it.
def price_cart(ctx):
    subtotal = ctx.cart.subtotal()
    return PricedCart(subtotal=subtotal, discounts=[], rejected=[], total=subtotal)
