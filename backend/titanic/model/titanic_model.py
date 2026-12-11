from typing import Literal

from pydantic import BaseModel, Field


class PassengerInput(BaseModel):
    sex: Literal["male", "female"]
    age: float = Field(ge=0, le=100)
    pclass: Literal[1, 2, 3]


class TitanicCounts(BaseModel):
    train_count: int
    test_count: int
    survived_count: int
    survival_rate: float


class AlgorithmScore(BaseModel):
    name: str
    accuracy: float


class TitanicSummary(TitanicCounts):
    algorithms: list[AlgorithmScore]


class Prediction(BaseModel):
    survived: bool
    probability: float
    model: str


class TrainPassenger(BaseModel):
    passenger_id: int
    survived: int
    pclass: int
    name: str
    gender: str
    age: float | None
    sib_sp: int
    parch: int
    ticket: str
    fare: float
    cabin: str | None
    embarked: str | None
