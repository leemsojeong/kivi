from typing import Literal

from pydantic import BaseModel, Field

AllocationStrategyName = Literal["equal", "proportional", "weighted", "greedy", "integer_programming", "genetic"]


class SeoulSessionRequest(BaseModel):
    """프론트엔드 시뮬레이션 설정에서 [전송] 버튼으로 보내오는 현재 입력 상태."""

    allocation_year: int = Field(ge=2026, le=2035)
    new_cctv_target: int = Field(ge=1, le=1000)
    district_min: int = Field(ge=0, le=10)
    district_max: int = Field(ge=1, le=150)
    strategy: AllocationStrategyName


class DistrictAllocation(BaseModel):
    district: str
    allocated_count: int
    expected_arrest_gain: float


class SeoulSessionResponse(BaseModel):
    """받은 설정(AllocationRequest 프로퍼티 값)과 검거율 최대화 배분 결과."""

    allocation_year: int
    new_cctv_target: int
    district_min: int
    district_max: int
    strategy: AllocationStrategyName
    current_arrest_rate: float
    expected_arrest_rate: float
    allocations: list[DistrictAllocation]


class SeoulModel:
    """derived_data/_merge.csv 한 행(자치구 하나)의 스키마.

    CSV 컬럼 → 프로퍼티
    district → district, cctv_count → cctv_count, 범죄 → crime_count, 검거 → arrest_count,
    인구수 → population, lat → lat, lng → lng, police_station_count → police_station_count
    """

    def __init__(self):
        self._district: str | None = None
        self._cctv_count: int | None = None
        self._crime_count: int | None = None
        self._arrest_count: int | None = None
        self._population: int | None = None
        self._lat: float | None = None
        self._lng: float | None = None
        self._police_station_count: int | None = None

    @property
    def district(self) -> str | None:
        return self._district

    @district.setter
    def district(self, district: str) -> None:
        self._district = district

    @property
    def cctv_count(self) -> int | None:
        return self._cctv_count

    @cctv_count.setter
    def cctv_count(self, cctv_count: int) -> None:
        self._cctv_count = cctv_count

    @property
    def crime_count(self) -> int | None:
        return self._crime_count

    @crime_count.setter
    def crime_count(self, crime_count: int) -> None:
        self._crime_count = crime_count

    @property
    def arrest_count(self) -> int | None:
        return self._arrest_count

    @arrest_count.setter
    def arrest_count(self, arrest_count: int) -> None:
        self._arrest_count = arrest_count

    @property
    def population(self) -> int | None:
        return self._population

    @population.setter
    def population(self, population: int) -> None:
        self._population = population

    @property
    def lat(self) -> float | None:
        return self._lat

    @lat.setter
    def lat(self, lat: float) -> None:
        self._lat = lat

    @property
    def lng(self) -> float | None:
        return self._lng

    @lng.setter
    def lng(self, lng: float) -> None:
        self._lng = lng

    @property
    def police_station_count(self) -> int | None:
        return self._police_station_count

    @police_station_count.setter
    def police_station_count(self, police_station_count: int) -> None:
        self._police_station_count = police_station_count
