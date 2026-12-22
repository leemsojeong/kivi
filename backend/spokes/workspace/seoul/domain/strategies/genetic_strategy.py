import random

from ..entities.allocation_request import AllocationRequest
from ..entities.seoul_model import SeoulModel
from .allocation_strategy import AllocationStrategy

SEED = 42  # 같은 입력이면 같은 결과가 나오도록 고정
POPULATION_SIZE = 60
GENERATIONS = 200
TOURNAMENT_SIZE = 3
MUTATION_RATE = 0.3
ELITE_COUNT = 2


class GeneticStrategy(AllocationStrategy):
    """유전 알고리즘: 여러 배분안을 만들고 좋은 안끼리 섞고(교차) 조금 바꾸며(변이) 더 나은 안을 찾는다.

    정답을 보장하지는 않는 근사 방법이다.
    """

    def __init__(self):
        pass

    def allocate(self, districts: list[SeoulModel], request: AllocationRequest) -> list[int]:
        rng = random.Random(SEED)
        low, high, total = request.district_min, request.district_max, request.new_cctv_target
        count = len(districts)
        # 구별로 0~최대 대수일 때의 추가 검거를 미리 계산해 둔다.
        gain_table = [[self.expected_arrest_gain(district, x) for x in range(high + 1)] for district in districts]

        def fitness(plan: list[int]) -> float:
            return sum(gain_table[index][plan[index]] for index in range(count))

        def repair(plan: list[int]) -> list[int]:
            """구별 최소·최대를 지키면서 합계를 total로 맞춘다."""
            plan = [min(max(value, low), high) for value in plan]
            difference = total - sum(plan)
            while difference != 0:
                index = rng.randrange(count)
                if difference > 0 and plan[index] < high:
                    plan[index] += 1
                    difference -= 1
                elif difference < 0 and plan[index] > low:
                    plan[index] -= 1
                    difference += 1
            return plan

        def random_plan() -> list[int]:
            return self.distribute_by_weights([rng.random() for _ in range(count)], total, low, high)

        def tournament(population: list[list[int]]) -> list[int]:
            return max(rng.sample(population, TOURNAMENT_SIZE), key=fitness)

        def crossover(mother: list[int], father: list[int]) -> list[int]:
            return repair([mother[index] if rng.random() < 0.5 else father[index] for index in range(count)])

        def mutate(plan: list[int]) -> list[int]:
            """한 구에서 몇 대를 빼서 다른 구로 옮긴다."""
            plan = plan[:]
            source, target = rng.sample(range(count), 2)
            amount = min(rng.randint(1, 10), plan[source] - low, high - plan[target])
            plan[source] -= amount
            plan[target] += amount
            return plan

        population = [random_plan() for _ in range(POPULATION_SIZE)]
        for _ in range(GENERATIONS):
            population.sort(key=fitness, reverse=True)
            next_population = population[:ELITE_COUNT]
            while len(next_population) < POPULATION_SIZE:
                child = crossover(tournament(population), tournament(population))
                if rng.random() < MUTATION_RATE:
                    child = mutate(child)
                next_population.append(child)
            population = next_population
        return max(population, key=fitness)
