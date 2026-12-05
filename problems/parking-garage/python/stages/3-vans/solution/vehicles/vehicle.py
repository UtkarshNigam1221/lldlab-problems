from dataclasses import dataclass
from typing import Literal

VehicleKind = Literal["motorcycle", "car", "van"]


@dataclass(frozen=True)
class Vehicle:
    plate: str
    kind: VehicleKind
    electric: bool = False
