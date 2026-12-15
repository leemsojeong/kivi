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


class FeatureInfo(BaseModel):
    feature: str
    korean_name: str
    data_type: str
    scale: str
    missing_count: int
    outlier_count: int | None


class FeatureSelection(BaseModel):
    feature: Literal[
        "PassengerId", "Pclass", "Name", "Sex", "Age", "SibSp",
        "Parch", "Ticket", "Fare", "Cabin", "Embarked",
    ]
    method: Literal[
        "keep_as_is", "label_encoding", "one_hot_encoding", "binning",
        "standardization", "drop_missing_rows", "mark_missing_value", "drop_feature",
    ]


class PreprocessRequest(BaseModel):
    selections: list[FeatureSelection] = Field(min_length=1)


class PreprocessResult(BaseModel):
    row_count: int
    columns: list[str]
    rows: list[dict[str, int | float | str | None]]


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
