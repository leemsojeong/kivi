class AllocationRequest:
    """CCTV 배분 시뮬레이션 설정(배분 연도, 신규 설치 목표, 구별 최소·최대, 배분 전략)."""

    def __init__(self):
        self._allocation_year: int | None = None
        self._new_cctv_target: int | None = None
        self._district_min: int | None = None
        self._district_max: int | None = None
        self._strategy: str | None = None

    @property
    def allocation_year(self) -> int | None:
        return self._allocation_year

    @allocation_year.setter
    def allocation_year(self, allocation_year: int) -> None:
        self._allocation_year = allocation_year

    @property
    def new_cctv_target(self) -> int | None:
        return self._new_cctv_target

    @new_cctv_target.setter
    def new_cctv_target(self, new_cctv_target: int) -> None:
        self._new_cctv_target = new_cctv_target

    @property
    def district_min(self) -> int | None:
        return self._district_min

    @district_min.setter
    def district_min(self, district_min: int) -> None:
        self._district_min = district_min

    @property
    def district_max(self) -> int | None:
        return self._district_max

    @district_max.setter
    def district_max(self, district_max: int) -> None:
        self._district_max = district_max

    @property
    def strategy(self) -> str | None:
        return self._strategy

    @strategy.setter
    def strategy(self, strategy: str) -> None:
        self._strategy = strategy
