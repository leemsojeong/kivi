from typing import Literal

from pydantic import BaseModel, Field


class PassengerInput(BaseModel):
    sex: Literal["male", "female"]
    age: float = Field(ge=0, le=100)
    pclass: Literal[1, 2, 3]
