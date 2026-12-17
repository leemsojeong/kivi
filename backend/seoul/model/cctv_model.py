from pydantic import BaseModel


class CctvStatus(BaseModel):
    name: str
    status: str


class DistrictCctv(BaseModel):
    district: str
    cctv_count: int
