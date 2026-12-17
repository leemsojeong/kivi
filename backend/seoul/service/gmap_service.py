import logging
import os

from ..model.gmap_model import PoliceStationLocation

logger = logging.getLogger(__name__)


class GoogleMapSingleton:
    """구글맵 클라이언트를 한 번만 만들어 모든 곳에서 같은 객체를 쓴다."""

    _instance = None

    def __new__(cls):
        if cls._instance is None:
            import googlemaps

            api_key = (os.getenv("GOOGLE_MAPS_API_KEY") or "").strip()
            if not api_key:
                raise RuntimeError("GOOGLE_MAPS_API_KEY 환경변수가 없습니다.")
            cls._instance = googlemaps.Client(key=api_key)
        return cls._instance


class GMapService:
    def __init__(self):
        pass

    def extract_district_from_address(self, address: str) -> str:
        """주소에서 '구'로 끝나는 첫 단어(자치구)를 꺼낸다."""
        districts = [word for word in address.split() if word.endswith("구")]
        if not districts:
            raise ValueError(f"주소에서 자치구를 찾지 못했습니다: {address}")
        return districts[0]

    def get_police_station_locations(self, office_names: list[str]) -> list[PoliceStationLocation]:
        """관서명(예: 중부서)으로 경찰서를 검색해 주소·좌표·자치구를 꺼낸다."""
        gmaps = GoogleMapSingleton()
        locations = []
        for office_name in office_names:
            station_name = "서울" + office_name[:-1] + "경찰서"
            results = gmaps.geocode(station_name, language="ko")
            if not results:
                raise ValueError(f"구글맵 검색 결과가 없습니다: {station_name}")
            address = results[0]["formatted_address"]
            location = results[0]["geometry"]["location"]
            logger.info("%s 검색 결과: %s", station_name, address)
            locations.append(
                PoliceStationLocation(
                    station_name=station_name,
                    address=address,
                    lat=location["lat"],
                    lng=location["lng"],
                    district=self.extract_district_from_address(address),
                )
            )
        return locations
