from ..model.seoul_model import SeoulModel

REQUIRED_FIELDS = [
    "district",
    "cctv_count",
    "crime_count",
    "arrest_count",
    "population",
    "lat",
    "lng",
    "police_station_count",
]


class AllocationBuilder:
    """SeoulModel(자치구 한 곳의 데이터)을 한 단계씩 채워서 만드는 빌더.

    사용 예:
        seoul_model = (
            AllocationBuilder()
            .set_district("강남구")
            .set_cctv_count(7364)
            .set_crime_count(6146)
            .set_arrest_count(4397)
            .set_population(562508)
            .set_location(37.5014626, 127.07208485)
            .set_police_station_count(2)
            .build()
        )
    """

    def __init__(self):
        self._seoul_model = SeoulModel()

    def set_district(self, district: str) -> "AllocationBuilder":
        self._seoul_model.district = district
        return self

    def set_cctv_count(self, cctv_count: int) -> "AllocationBuilder":
        self._seoul_model.cctv_count = cctv_count
        return self

    def set_crime_count(self, crime_count: int) -> "AllocationBuilder":
        self._seoul_model.crime_count = crime_count
        return self

    def set_arrest_count(self, arrest_count: int) -> "AllocationBuilder":
        self._seoul_model.arrest_count = arrest_count
        return self

    def set_population(self, population: int) -> "AllocationBuilder":
        self._seoul_model.population = population
        return self

    def set_location(self, lat: float, lng: float) -> "AllocationBuilder":
        self._seoul_model.lat = lat
        self._seoul_model.lng = lng
        return self

    def set_police_station_count(self, police_station_count: int) -> "AllocationBuilder":
        self._seoul_model.police_station_count = police_station_count
        return self

    def build(self) -> SeoulModel:
        """빠진 값이 있으면 만들지 않고 ValueError로 알린다."""
        missing_fields = [
            field for field in REQUIRED_FIELDS if getattr(self._seoul_model, field) is None
        ]
        if missing_fields:
            raise ValueError(f"값이 비어 있는 항목: {', '.join(missing_fields)}")
        return self._seoul_model
