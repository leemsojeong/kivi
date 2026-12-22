from abc import ABC, abstractmethod
from zipfile import Path

from backend.spokes.workspace.titanic.domain.strategies.learning_strategy import LearningStrategy


class TitanicUseCase(ABC):
    @abstractmethod
    def encode_row(row: dict[str, str]) -> dict[str, int]:
        ...

    @abstractmethod
    def preprocess() -> None:
        ...

    @abstractmethod   
    def modeling(strategy: LearningStrategy) -> None:
        ...
        
    @abstractmethod
    def learning(
            strategy: LearningStrategy | None = None
       ) -> dict[str, float]:
        ...
    
    @abstractmethod    
    def postprocessing(
            strategy: LearningStrategy | None = None
        ) -> list[int]:
        ...
        
    @abstractmethod
    def submit(
            output_path: str | Path | None = None
        ) -> list[dict[str, int]]:
        ...
        
    @abstractmethod
    def get_counts():
        ...
        
        
    @abstractmethod
    def get_features():
        ...
    
    @abstractmethod
    def preview_preprocessing(selections: list[dict]):        
        ...
        
    @abstractmethod
    def get_summary():
        ...
        
  
    @abstractmethod
    def predict(sex: str, age: float, pclass: int):
        ... 
        
    @abstractmethod
    def _require_preprocessed() -> None:
        ...
        
            