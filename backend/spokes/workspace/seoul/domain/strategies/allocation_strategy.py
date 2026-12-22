import math
from abc import ABC, abstractmethod

from ..entities.allocation_request import AllocationRequest
from ..entities.seoul_model import SeoulModel


class AllocationStrategy(ABC):
    """CCTV 배분 전략의 공통 뼈대(전략 패턴의 Strategy).

    목표: 서울 전체 검거율 = (검거 + 예상 추가 검거) / 발생 을 최대로 만든다.
    발생 건수 합계는 바뀌지 않으므로 '예상 추가 검거 합계'를 최대로 만드는 것과 같다.

    [가정] 구 하나에 CCTV를 x대 더 달면, 그 구의 미검거 건수(발생 - 검거) 중
    ln((기존 CCTV + x) / 기존 CCTV) 비율만큼이 추가로 검거된다.
    - 미검거가 많은 구일수록, 기존 CCTV가 적은 구일수록 효과가 크다.
    - 같은 구에 계속 달수록 한 대당 효과가 줄어든다(체감).
    """

    def __init__(self):
        pass

    @abstractmethod
    def allocate(self, districts: list[SeoulModel], request: AllocationRequest) -> list[int]:
        """districts와 같은 순서로 구별 신규 CCTV 대수를 돌려준다."""

    @staticmethod
    def unresolved_count(district: SeoulModel) -> int:
        # 검거가 발생보다 많은 구(예: 종로구)는 미검거를 0으로 본다.
        return max(district.crime_count - district.arrest_count, 0)

    @staticmethod
    def expected_arrest_gain(district: SeoulModel, new_cctv_count: int) -> float:
        """CCTV를 new_cctv_count대 더 달았을 때 예상되는 추가 검거 건수."""
        unresolved = AllocationStrategy.unresolved_count(district)
        return unresolved * math.log((district.cctv_count + new_cctv_count) / district.cctv_count)

    @staticmethod
    def distribute_by_weights(weights: list[float], total: int, low: int, high: int) -> list[int]:
        """가중치 비율대로 total대를 나누되, 구마다 low 이상 high 이하의 정수가 되게 맞춘다."""
        count = len(weights)
        if sum(weights) <= 0:
            weights = [1.0] * count
        room = high - low
        remaining = float(total - low * count)
        shares = [0.0] * count
        active = set(range(count))

        # 최대치(room)를 넘는 구는 최대치로 고정하고, 남은 수량을 나머지 구에 다시 비율대로 나눈다.
        while active and remaining > 1e-9:
            weight_sum = sum(weights[index] for index in active)
            active_weight = (lambda index: weights[index]) if weight_sum > 0 else (lambda index: 1.0)
            weight_sum = weight_sum if weight_sum > 0 else float(len(active))
            capped = [index for index in active if remaining * active_weight(index) / weight_sum >= room]
            if capped:
                for index in capped:
                    shares[index] = room
                    remaining -= room
                    active.remove(index)
                continue
            for index in active:
                shares[index] = remaining * active_weight(index) / weight_sum
            remaining = 0.0

        # 소수점은 버린 뒤, 남는 수량은 소수점이 큰 구부터 1대씩 더 준다(최대 나머지 방식).
        counts = [math.floor(share) for share in shares]
        leftover = (total - low * count) - sum(counts)
        order = sorted(range(count), key=lambda index: shares[index] - counts[index], reverse=True)
        for index in order:
            if leftover <= 0:
                break
            if counts[index] < room:
                counts[index] += 1
                leftover -= 1
        return [low + value for value in counts]
