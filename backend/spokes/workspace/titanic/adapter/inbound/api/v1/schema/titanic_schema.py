from pydantic import BaseModel, Field

from backend.spokes.workspace.titanic.domain.entities.processing_model import FeatureSelection


class TitanicSchema:
    def __init__(self):
        pass

class PreprocessResult(BaseModel):
    row_count: int
    columns: list[str]
    rows: list[dict[str, int | float | str | None]]
    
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


class FeatureInfo(BaseModel):
    feature: str
    korean_name: str
    data_type: str
    scale: str
    missing_count: int
    outlier_count: int | None

class PreprocessRequest(BaseModel):
    selections: list[FeatureSelection] = Field(min_length=1)