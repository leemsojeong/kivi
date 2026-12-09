from fastapi import APIRouter

from titanic.service.titanic_service import TitanicService

router = APIRouter()

@router.get("/titanic")
async def get_titanic():
    train_data = TitanicService().extract_train_data()
    return {"length": len(train_data)}


if __name__ == "__main__":
    import uvicorn
    from fastapi import FastAPI

    app = FastAPI()
    app.include_router(router)
    uvicorn.run(app, port=8001)
