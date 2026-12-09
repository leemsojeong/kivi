from fastapi import APIRouter

from titanic.model.titanic_model import PassengerInput
from titanic.service.titanic_service import get_titanic_service

router = APIRouter()

@router.get("/titanic")
async def get_titanic():
    return {"train_count": 0, "test_count": 0, "survived_count": 0, "survival_rate": 0}


@router.get("/titanic/summary")
def get_titanic_summary():
    return get_titanic_service().summary()


@router.post("/titanic/predict")
def predict_survival(passenger: PassengerInput):
    return get_titanic_service().predict(passenger.sex, passenger.age, passenger.pclass)


if __name__ == "__main__":
    import uvicorn
    from fastapi import FastAPI

    app = FastAPI()
    app.include_router(router)
    uvicorn.run(app, port=8001)
