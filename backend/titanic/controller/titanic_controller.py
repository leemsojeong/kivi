from fastapi import APIRouter

from titanic.model.titanic_model import PassengerInput, Prediction, TitanicCounts, TitanicSummary
from titanic.service.titanic_service import TitanicService

router = APIRouter()

@router.get("/titanic", response_model=TitanicCounts)
async def get_titanic():
    return TitanicService().get_counts()


@router.get("/titanic/summary", response_model=TitanicSummary)
def get_titanic_summary():
    return TitanicService().get_summary()


@router.post("/titanic/predict", response_model=Prediction)
def predict_titanic(passenger: PassengerInput):
    return TitanicService().predict(passenger.sex, passenger.age, passenger.pclass)


if __name__ == "__main__":
    import uvicorn
    from fastapi import FastAPI

    app = FastAPI()
    app.include_router(router)
    uvicorn.run(app, port=8001)
