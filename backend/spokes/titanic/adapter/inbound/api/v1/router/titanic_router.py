from fastapi import APIRouter, HTTPException

from ......domain.entities.processing_model import FeatureInfo, PassengerInput, Prediction, PreprocessRequest, PreprocessResult, TitanicCounts, TitanicSummary, TrainPassenger
from ......app.services.extract_service import ExtractService
from ......app.services.predict_service import PredictService
from ......app.services.titanic_service import TitanicService

router = APIRouter()

@router.get("/titanic")
def get_titanic():
    return TitanicService().get_counts()


@router.get("/titanic/train", response_model=list[TrainPassenger])
def get_titanic_train():
    try:
        return ExtractService().get_train_passengers()
    except (FileNotFoundError, KeyError, ValueError) as error:
        raise HTTPException(status_code=500, detail=f"학습 데이터를 읽을 수 없습니다: {error}")


@router.get("/titanic/summary", response_model=TitanicSummary)
def get_titanic_algorithms():
    return TitanicService().get_summary()


@router.get("/titanic/features", response_model=list[FeatureInfo])
def get_titanic_features():
    return TitanicService().get_features()


@router.post("/titanic/preprocess", response_model=PreprocessResult)
def preprocess_titanic(request: PreprocessRequest):
    try:
        return TitanicService().preview_preprocessing([selection.model_dump() for selection in request.selections])
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.post("/titanic/predict", response_model=Prediction)
def predict_titanic_survival(passenger: PassengerInput):
    return TitanicService().predict(passenger.sex, passenger.age, passenger.pclass)


@router.get("/titanic/test")
def get_titanic_summary():
    return None


@router.get("/titanic/survivors", response_model=list[TrainPassenger])
def get_titanic_survivors():
    try:
        return ExtractService().get_survivors()
    except (FileNotFoundError, KeyError, ValueError) as error:
        raise HTTPException(status_code=500, detail=f"학습 데이터를 읽을 수 없습니다: {error}")


if __name__ == "__main__":
    import uvicorn
    from fastapi import FastAPI

    app = FastAPI()
    app.include_router(router)
    uvicorn.run(app, port=8001)


@router.post("/predict", response_model=Prediction)
def predict(passenger: PassengerInput):
    return PredictService().predict(passenger.sex, passenger.age, passenger.pclass)
