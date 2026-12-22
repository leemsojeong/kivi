import logging
import os

from ....use_cases.dtos.gmap_dto import PoliceStationLocation

logger = logging.getLogger(__name__)

SEOUL_DISTRICTS = {
    "종로구", "중구", "용산구", "성동구", "광진구", "동대문구", "중랑구", "성북구", "강북구",
    "도봉구", "노원구", "은평구", "서대문구", "마포구", "양천구", "강서구", "구로구", "금천구",
    "영등포구", "동작구", "관악구", "서초구", "강남구", "송파구", "강동구",
}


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


class GmapRepository:
    def __init__(self):
        pass

    def extract_district_from_address(self, address: str) -> str:
        """주소에서 서울 25개 자치구 이름과 일치하는 첫 단어를 꺼낸다."""
        districts = [word for word in address.split() if word in SEOUL_DISTRICTS]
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
            try:
                district = self.extract_district_from_address(address)
            except ValueError:
                # 주소에 자치구가 없으면 좌표로 다시 찾는다(역지오코딩).
                address, district = self._find_district_by_location(gmaps, location)
            locations.append(
                PoliceStationLocation(
                    station_name=station_name,
                    address=address,
                    lat=location["lat"],
                    lng=location["lng"],
                    district=district,
                )
            )
        return locations

    def _find_district_by_location(self, gmaps, location: dict) -> tuple[str, str]:
        """좌표로 주소를 다시 찾아 자치구가 들어 있는 첫 주소와 자치구를 돌려준다."""
        results = gmaps.reverse_geocode((location["lat"], location["lng"]), language="ko")
        for result in results:
            address = result["formatted_address"]
            try:
                return address, self.extract_district_from_address(address)
            except ValueError:
                continue
        raise ValueError(f"좌표에서 자치구를 찾지 못했습니다: {location}")
