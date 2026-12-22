from abc import ABC, abstractmethod


class PredictUseCase(ABC):
    
    @abstractmethod
    def predict(self, sex: str, age: float, pclass: int) -> dict[str, bool | float | str]:
        
        ...
        