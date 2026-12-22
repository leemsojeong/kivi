from ...domain.entities.allocation_request import AllocationRequest
from ...domain.entities.seoul_model import DistrictAllocation, SeoulSessionRequest, SeoulSessionResponse
from ...domain.strategies.allocation_strategy import AllocationStrategy
from ...domain.strategies.equal_strategy import EqualStrategy
from ...domain.strategies.genetic_strategy import GeneticStrategy
from ...domain.strategies.greedy_strategy import GreedyStrategy
from ...domain.strategies.integer_programming_strategy import IntegerProgrammingStrategy
from ...domain.strategies.proportional_strategy import ProportionalStrategy
from ...domain.strategies.weighted_strategy import WeightedStrategy
from .cctv_interactor import CctvInteractor

DISTRICT_COUNT = 25

# 화면에서 고른 배분 전략 이름 → 전략 클래스
STRATEGIES: dict[str, type[AllocationStrategy]] = {
    "equal": EqualStrategy,
    "proportional": ProportionalStrategy,
    "weighted": WeightedStrategy,
    "greedy": GreedyStrategy,
    "integer_programming": IntegerProgrammingStrategy,
    "genetic": GeneticStrategy,
}


class SeoulInteractor:
    def __init__(self):
        pass

    def receive_session(self, session: SeoulSessionRequest) -> SeoulSessionResponse:
        """전송된 세션(시뮬레이션 설정)을 AllocationRequest 프로퍼티에 담고, 고른 전략으로 구별 배분을 계산한다."""
        if session.district_min > session.district_max:
            raise ValueError("자치구별 최소 대수가 최대 대수보다 큽니다.")
        if session.new_cctv_target < session.district_min * DISTRICT_COUNT:
            raise ValueError(
                f"신규 설치 목표가 25개 구 최소 합계({session.district_min * DISTRICT_COUNT}대)보다 작습니다."
            )
        if session.new_cctv_target > session.district_max * DISTRICT_COUNT:
            raise ValueError(
                f"신규 설치 목표가 25개 구 최대 합계({session.district_max * DISTRICT_COUNT}대)보다 큽니다."
            )

        allocation_request = AllocationRequest()
        allocation_request.allocation_year = session.allocation_year
        allocation_request.new_cctv_target = session.new_cctv_target
        allocation_request.district_min = session.district_min
        allocation_request.district_max = session.district_max
        allocation_request.strategy = session.strategy

        districts = CctvInteractor().get_seoul_models()
        strategy = STRATEGIES[allocation_request.strategy]()
        counts = strategy.allocate(districts, allocation_request)

        allocations = [
            DistrictAllocation(
                district=district.district,
                allocated_count=count,
                expected_arrest_gain=round(AllocationStrategy.expected_arrest_gain(district, count), 1),
            )
            for district, count in zip(districts, counts)
        ]
        allocations.sort(key=lambda item: item.allocated_count, reverse=True)

        total_crime = sum(district.crime_count for district in districts)
        total_arrest = sum(district.arrest_count for district in districts)
        total_gain = sum(
            AllocationStrategy.expected_arrest_gain(district, count) for district, count in zip(districts, counts)
        )

        return SeoulSessionResponse(
            allocation_year=allocation_request.allocation_year,
            new_cctv_target=allocation_request.new_cctv_target,
            district_min=allocation_request.district_min,
            district_max=allocation_request.district_max,
            strategy=allocation_request.strategy,
            current_arrest_rate=round(total_arrest / total_crime * 100, 2),
            expected_arrest_rate=round((total_arrest + total_gain) / total_crime * 100, 2),
            allocations=allocations,
        )
