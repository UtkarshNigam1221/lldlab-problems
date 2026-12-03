from dataclasses import dataclass, replace
from typing import Optional


@dataclass
class Customer:
    id: str
    email: str
    phone: Optional[str] = None
    sms_opt_out: bool = False  # the customer asked not to get text messages


class CustomerRepo:
    def __init__(self):
        self._customers = {}

    def add(self, customer_id, email, phone=None, sms_opt_out=False):
        self._customers[customer_id] = Customer(customer_id, email, phone, sms_opt_out)

    def get(self, customer_id):
        if customer_id not in self._customers:
            raise ValueError(f"No customer {customer_id}")
        return replace(self._customers[customer_id])
