from fastapi import APIRouter, File, HTTPException, UploadFile

from backend.spokes.launcher.feature.model.feature_model import UploadResult
from backend.spokes.launcher.feature.service.feature_service import FeatureService


router = APIRouter(prefix="/feature")

@router.get("")
def feature():
    return {"message" : "Feature engineer is working"}


@router.post("/upload", response_model=UploadResult)
async def upload_feature_files(files: list[UploadFile] = File(...)):
    try:
        return await FeatureService().save_files(files)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
