import heapq

from ..entities.allocation_request import AllocationRequest
from ..entities.seoul_model import SeoulModel
from .allocation_strategy import AllocationStrategy


class GreedyStrategy(AllocationStrategy):
    """1대씩, 지금 달았을 때 추가 검거가 가장 많이 늘어나는 구에 준다.

    한 구에 달수록 효과가 줄어드는(체감) 목표 함수에서는 이 방법이 최적해와 같은 결과를 낸다.
    """

    def __init__(self):
        pass

    def allocate(self, districts: list[SeoulModel], request: AllocationRequest) -> list[int]:
        counts = [request.district_min] * len(districts)

        def marginal_gain(index: int) -> float:
            district = districts[index]
            return self.expected_arrest_gain(district, counts[index] + 1) - self.expected_arrest_gain(
                district, counts[index]
            )

        # heapq는 가장 작은 값을 꺼내므로 음수로 넣는다. 같은 값이면 앞 순서 구가 먼저다.
        heap = [(-marginal_gain(index), index) for index in range(len(districts)) if counts[index] < request.district_max]
        heapq.heapify(heap)
        remaining = request.new_cctv_target - sum(counts)
        while remaining > 0 and heap:
            _, index = heapq.heappop(heap)
            counts[index] += 1
            remaining -= 1
            if counts[index] < request.district_max:
                heapq.heappush(heap, (-marginal_gain(index), index))
        return counts
