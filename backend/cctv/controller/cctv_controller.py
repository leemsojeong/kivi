from fastapi import APIRouter

from ..model.cctv_model import CctvStatus
from ..service.cctv_service import CctvService

router = APIRouter(prefix="/cctv")


@router.get("", response_model=CctvStatus)
def get_cctv_status():
    return CctvService().get_status()
