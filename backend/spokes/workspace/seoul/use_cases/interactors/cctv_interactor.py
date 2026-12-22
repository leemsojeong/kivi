import json
import logging
from pathlib import Path

import pandas as pd

from ...domain.entities.allocation_builder import AllocationBuilder
from ..dtos.cctv_dto import DistrictAnalysis, DistrictBoundary, DistrictCctv
from ..dtos.gmap_dto import PoliceStationLocation
from ...domain.entities.seoul_model import SeoulModel

logger = logging.getLogger(__name__)

DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"
CCTV_FILE = DATA_DIR / "cctv.xlsx"
POLICE_STATION_FILE = DATA_DIR / "police_station.csv"
MERGE_FILE = DATA_DIR / "derived_data" / "_merge.csv"
GEO_FILE = DATA_DIR / "geo_data" / "seoul.json"


class CctvInteractor:
    """cctv의 비즈니스 로직과 데이터 매핑을 담당한다."""

    def __init__(self):
        pass

    def get_status(self) -> dict[str, str]:
        return {"name": "cctv", "status": "ok"}

    def get_district_cctv_counts(self) -> list[DistrictCctv]:
        """cctv.xlsx에서 2025년 구별 CCTV 대수만 꺼낸다. 합계 행은 뺀다."""
        cctv_df = pd.read_excel(CCTV_FILE, header=2)
        cctv_df = cctv_df[["구분", "2025년"]].dropna(subset=["구분"])
        cctv_df = cctv_df[cctv_df["구분"] != "계"]
        return [
            DistrictCctv(district=row["구분"], cctv_count=int(row["2025년"]))
            for _, row in cctv_df.iterrows()
        ]

    def get_seoul_models(self) -> list[SeoulModel]:
        """_merge.csv의 각 행을 AllocationBuilder로 SeoulModel(영문 프로퍼티)로 만든다."""
        merge_df = pd.read_csv(MERGE_FILE, encoding="utf-8-sig")
        return [
            AllocationBuilder()
            .set_district(row["district"])
            .set_cctv_count(int(row["cctv_count"]))
            .set_crime_count(int(row["범죄"]))
            .set_arrest_count(int(row["검거"]))
            .set_population(int(row["인구수"]))
            .set_location(float(row["lat"]), float(row["lng"]))
            .set_police_station_count(int(row["police_station_count"]))
            .build()
            for _, row in merge_df.iterrows()
        ]

    def get_district_analysis(self) -> list[DistrictAnalysis]:
        """SeoulModel 목록에 검거율·인구 1만 명당 범죄·CCTV 비율을 더해 응답 모델로 바꾼다."""
        return [
            DistrictAnalysis(
                district=seoul_model.district,
                cctv_count=seoul_model.cctv_count,
                crime_count=seoul_model.crime_count,
                arrest_count=seoul_model.arrest_count,
                population=seoul_model.population,
                police_station_count=seoul_model.police_station_count,
                arrest_rate=round(seoul_model.arrest_count / seoul_model.crime_count * 100, 1),
                crime_per_10k_people=round(seoul_model.crime_count / seoul_model.population * 10000, 1),
                cctv_per_10k_people=round(seoul_model.cctv_count / seoul_model.population * 10000, 1),
            )
            for seoul_model in self.get_seoul_models()
        ]

    def get_district_boundaries(self) -> list[DistrictBoundary]:
        """seoul.json에서 자치구 이름과 경계 좌표([경도, 위도] 목록)만 꺼낸다."""
        geo = json.loads(GEO_FILE.read_text(encoding="utf-8"))
        boundaries = []
        for feature in geo["features"]:
            geometry = feature["geometry"]
            if geometry["type"] != "Polygon":
                raise ValueError(f"지원하지 않는 경계 형식입니다: {geometry['type']}")
            boundaries.append(
                DistrictBoundary(
                    district=feature["properties"]["name"],
                    coordinates=geometry["coordinates"][0],
                )
            )
        return boundaries

    def get_police_stations(self) -> list[PoliceStationLocation]:
        """police_station.csv에서 경찰서 이름·주소·좌표·자치구를 꺼낸다."""
        station_df = pd.read_csv(POLICE_STATION_FILE, encoding="utf-8-sig")
        return [
            PoliceStationLocation(
                station_name=row["station_name"],
                address=row["address"],
                lat=float(row["lat"]),
                lng=float(row["lng"]),
                district=row["district"],
            )
            for _, row in station_df.iterrows()
        ]
