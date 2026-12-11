class Passenger:

    def __init__(self, passenger_id, pclass, name, gender, age, sib_sp, parch, ticket, fare, cabin, embarked):
        self.passenger_id = passenger_id
        self.pclass = pclass
        self.name = name
        self.gender = gender
        self.age = age
        self.sib_sp = sib_sp
        self.parch = parch
        self.ticket = ticket
        self.fare = fare
        self.cabin = cabin
        self.embarked = embarked

    def encode_title(self):
        if "," not in self.name or "." not in self.name.split(",", 1)[1]:
            raise ValueError(f"타이틀을 찾을 수 없는 이름: {self.name}")
        title = self.name.split(",", 1)[1].split(".", 1)[0].strip()
        titles = {
            "Mr": 1,
            "Rev": 1,
            "Don": 1,
            "Capt": 1,
            "Jonkheer": 1,
            "Master": 2,
            "Dr": 2,
            "Col": 2,
            "Major": 2,
            "Miss": 3,
            "Mrs": 3,
            "Mlle": 3,
            "Ms": 3,
            "Mme": 3,
            "Lady": 3,
            "Sir": 3,
            "the Countess": 3,
            "Dona": 3,
        }
        if title not in titles:
            raise ValueError(f"알 수 없는 타이틀: {title}")
        return titles[title]

    def encode_gender(self):
        if self.gender == "male":
            return 1
        if self.gender == "female":
            return 0
        raise ValueError(f"알 수 없는 성별 값: {self.gender}")

    def encode_pclass(self):
        if str(self.pclass) in ("1", "2", "3"):
            return int(self.pclass)
        raise ValueError(f"알 수 없는 객실 등급 값: {self.pclass}")

    def encode_embarked(self):
        if self.embarked in (None, ""):
            return 0
        if self.embarked == "S":
            return 0
        if self.embarked == "C":
            return 1
        if self.embarked == "Q":
            return 2
        raise ValueError(f"알 수 없는 탑승 항구 값: {self.embarked}")

    def encode_age(self):
        if self.age in (None, ""):
            return 0
        age = float(self.age)
        if age < 0:
            raise ValueError(f"알 수 없는 나이 값: {self.age}")
        if age < 5:
            return 0
        if age < 13:
            return 1
        if age < 18:
            return 2
        if age < 35:
            return 3
        if age < 60:
            return 4
        return 5

    def encode_fare(self):
        if self.fare in (None, ""):
            return 3
        fare = float(self.fare)
        if fare < 0:
            raise ValueError(f"알 수 없는 요금 값: {self.fare}")
        if fare <= 8.6625:
            return 3
        if fare <= 26.0:
            return 2
        return 1


