from ..entities.allocation_request import AllocationRequest
from ..entities.seoul_model import SeoulModel
from .allocation_strategy import AllocationStrategy


class WeightedStrategy(AllocationStrategy):
    """기존 CCTV 1대당 미검거 건수를 가중치로 나눈다(카메라가 부족한 구에 더 준다)."""

    def __init__(self):
        pass

    def allocate(self, districts: list[SeoulModel], request: AllocationRequest) -> list[int]:
        weights = [self.unresolved_count(district) / district.cctv_count for district in districts]
        return self.distribute_by_weights(
            weights, request.new_cctv_target, request.district_min, request.district_max
        )
