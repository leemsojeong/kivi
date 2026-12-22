import numpy as np
from scipy.optimize import Bounds, LinearConstraint, milp

from ..entities.allocation_request import AllocationRequest
from ..entities.seoul_model import SeoulModel
from .allocation_strategy import AllocationStrategy


class IntegerProgrammingStrategy(AllocationStrategy):
    """정수계획법(MILP)으로 예상 추가 검거 합계가 최대인 배분을 정확히 구한다.

    변수 y[구, k] = 1 이면 그 구의 (최소 + k + 1)번째 CCTV를 단다는 뜻(0 또는 1).
    목표: Σ y × (그 한 대로 늘어나는 추가 검거) 최대
    제약: Σ y = 신규 설치 목표 - 25 × 최소  (구별 최대는 k의 개수로 자동 제한)
    """

    def __init__(self):
        pass

    def allocate(self, districts: list[SeoulModel], request: AllocationRequest) -> list[int]:
        low, high = request.district_min, request.district_max
        units = high - low
        if units == 0:
            return [low] * len(districts)
        gains = []
        for district in districts:
            for extra in range(units):
                gains.append(
                    self.expected_arrest_gain(district, low + extra + 1)
                    - self.expected_arrest_gain(district, low + extra)
                )
        variable_count = len(gains)
        extra_total = request.new_cctv_target - low * len(districts)

        result = milp(
            c=-np.array(gains),  # milp는 최소화만 하므로 부호를 바꿔 최대화한다.
            constraints=LinearConstraint(np.ones((1, variable_count)), extra_total, extra_total),
            integrality=np.ones(variable_count),
            bounds=Bounds(0, 1),
        )
        if not result.success:
            raise ValueError(f"정수계획법으로 해를 찾지 못했습니다: {result.message}")

        chosen = np.round(result.x).astype(int).reshape(len(districts), units)
        return [low + int(row.sum()) for row in chosen]
