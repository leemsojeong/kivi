from ..entities.allocation_request import AllocationRequest
from ..entities.seoul_model import SeoulModel
from .allocation_strategy import AllocationStrategy


class ProportionalStrategy(AllocationStrategy):
    """미검거 건수(발생 - 검거)에 비례해 나눈다."""

    def __init__(self):
        pass

    def allocate(self, districts: list[SeoulModel], request: AllocationRequest) -> list[int]:
        weights = [float(self.unresolved_count(district)) for district in districts]
        return self.distribute_by_weights(
            weights, request.new_cctv_target, request.district_min, request.district_max
        )
