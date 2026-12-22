from fastapi import APIRouter

from ...model{{name}}_model import {{Name}}Status
from ...service{{name}}_service import {{Name}}Service

router = APIRouter(prefix="/{{url}}")


@router.get("", response_model={{Name}}Status)
def get_{{name}}_status():
    return {{Name}}Service().get_status()
