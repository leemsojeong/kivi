from pydantic import BaseModel


class DistrictCrime(BaseModel):
    district: str
    occurrence_count: int
    arrest_count: int
