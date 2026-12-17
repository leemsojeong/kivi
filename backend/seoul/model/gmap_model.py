from pydantic import BaseModel


class PoliceStationLocation(BaseModel):
    station_name: str
    address: str
    lat: float
    lng: float
    district: str
