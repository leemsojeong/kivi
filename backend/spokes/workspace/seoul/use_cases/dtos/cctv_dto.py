from typing import Literal

from pydantic import BaseModel


class CctvStatus(BaseModel):
    name: str
    status: str


class DistrictCctv(BaseModel):
    district: str
    cctv_count: int


class DistrictAnalysis(BaseModel):
    district: str
    cctv_count: int
    crime_count: int
    arrest_count: int
    population: int
    police_station_count: int
    arrest_rate: float
    crime_per_10k_people: float
    cctv_per_10k_people: float


class ChartInfo(BaseModel):
    chart_name: str
    group: Literal["correlation", "heatmap"]
    title: str
    description: str


class DistrictBoundary(BaseModel):
    district: str
    coordinates: list[list[float]]
