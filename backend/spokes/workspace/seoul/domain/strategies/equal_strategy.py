from ..entities.allocation_request import AllocationRequest
from ..entities.seoul_model import SeoulModel
from .allocation_strategy import AllocationStrategy


class EqualStrategy(AllocationStrategy):
    """25개 구에 똑같이 나눈다(나누어떨어지지 않는 나머지는 1대씩 더 준다)."""

    def __init__(self):
        pass

    def allocate(self, districts: list[SeoulModel], request: AllocationRequest) -> list[int]:
        return self.distribute_by_weights(
            [1.0] * len(districts), request.new_cctv_target, request.district_min, request.district_max
        )
