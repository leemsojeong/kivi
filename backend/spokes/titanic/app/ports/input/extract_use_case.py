from abc import ABC, abstractmethod


class ExtractUseCase(ABC):
    @abstractmethod
    def extract_train_data():
        ...
    
    @abstractmethod   
    def get_train_passengers():
        ...
        
    @abstractmethod
    def get_test_passengers():
        ...