from fastapi import APIRouter, HTTPException, status

from ..model.cctv_model import CctvStatus, DistrictCctv
from ..service.cctv_service import CctvService

router = APIRouter(prefix="/cctv")


@router.get("", response_model=CctvStatus)
def get_cctv_status():
    return CctvService().get_status()


@router.get("/districts", response_model=list[DistrictCctv])
def get_district_cctv_counts():
    try:
        return CctvService().get_district_cctv_counts()
    except (FileNotFoundError, KeyError) as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="CCTV 데이터 파일을 읽지 못했습니다.",
        ) from error
