from typing import Literal

from pydantic import BaseModel, Field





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







class FeatureSelection(BaseModel):
    feature: Literal[
        "PassengerId", "Pclass", "Name", "Sex", "Age", "SibSp",
        "Parch", "Ticket", "Fare", "Cabin", "Embarked",
    ]
    method: Literal[
        "keep_as_is", "label_encoding", "one_hot_encoding", "binning",
        "standardization", "drop_missing_rows", "mark_missing_value", "drop_feature",
    ]








