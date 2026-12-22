from pathlib import Path

import pandas as pd

from ....use_cases.dtos.crime_dto import DistrictCrime

CRIME_FILE = Path(__file__).resolve().parent.parent.parent.parent / "data" / "crime.csv"


class CrimeRepository:
    """범죄 데이터의 비즈니스 로직과 데이터 매핑을 담당한다."""

    def __init__(self):
        pass

    def get_district_crime_counts(self) -> list[DistrictCrime]:
        """crime.csv에서 2021년 구별 발생·검거 건수를 범죄 유형 구분 없이 합쳐서 꺼낸다."""
        # 두 번째 줄은 영문 컬럼명(yr, signgu ...)이라 건너뛴다.
        crime_df = pd.read_csv(CRIME_FILE, encoding="utf-8-sig", skiprows=[1])
        crime_df = crime_df[crime_df["기준년"] == 2021]
        district_df = crime_df.groupby("시군구")[["발생(건)", "검거(건)"]].sum()
        return [
            DistrictCrime(
                district=district,
                occurrence_count=int(row["발생(건)"]),
                arrest_count=int(row["검거(건)"]),
            )
            for district, row in district_df.iterrows()
        ]
