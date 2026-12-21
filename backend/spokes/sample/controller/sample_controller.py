from fastapi import APIRouter

from ..model.sample_model import SampleStatus
from ..service.sample_service import SampleService

router = APIRouter(prefix="/sample")


@router.get("", response_model=SampleStatus)
def get_sample_status():
    return SampleService().get_status()
