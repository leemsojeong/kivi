import logging
from pathlib import Path

import pandas as pd

from ..model.cctv_model import DistrictCctv

logger = logging.getLogger(__name__)

CCTV_FILE = Path(__file__).resolve().parent.parent / "data" / "cctv.xlsx"


class CctvService:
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
