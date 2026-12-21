from fastapi import APIRouter, HTTPException, Response, status

from ..model.cctv_model import ChartInfo, CctvStatus, DistrictAnalysis, DistrictBoundary, DistrictCctv
from ..model.gmap_model import PoliceStationLocation
from ..model.seoul_model import SeoulSessionRequest, SeoulSessionResponse
from ..service.analysis_service import AnalysisService
from ..service.cctv_service import CctvService
from ..service.seoul_service import SeoulService

router = APIRouter(prefix="/cctv")


@router.get("", response_model=CctvStatus)
def get_cctv_status():
    return CctvService().get_status()


@router.get("/districts", response_model=list[DistrictCctv])
def get_district_cctv_counts():
    try:
        return CctvService().get_district_cctv_counts()
    except (FileNotFoundError, KeyError) as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="CCTV 데이터 파일을 읽지 못했습니다.",
        ) from error


@router.get("/analysis", response_model=list[DistrictAnalysis])
def get_district_analysis():
    try:
        return CctvService().get_district_analysis()
    except (FileNotFoundError, KeyError, ValueError, ZeroDivisionError) as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="구별 분석 데이터 파일을 읽지 못했습니다.",
        ) from error


@router.get("/boundaries", response_model=list[DistrictBoundary])
def get_district_boundaries():
    try:
        return CctvService().get_district_boundaries()
    except (FileNotFoundError, KeyError, ValueError) as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="자치구 경계 데이터 파일을 읽지 못했습니다.",
        ) from error


@router.get("/police-stations", response_model=list[PoliceStationLocation])
def get_police_stations():
    try:
        return CctvService().get_police_stations()
    except (FileNotFoundError, KeyError, ValueError) as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="경찰서 위치 데이터 파일을 읽지 못했습니다.",
        ) from error


@router.get("/charts", response_model=list[ChartInfo])
def get_chart_infos():
    try:
        return AnalysisService().get_chart_infos()
    except (FileNotFoundError, KeyError, ValueError) as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="분석 그래프 정보를 만들지 못했습니다.",
        ) from error


@router.get("/charts/{chart_name}/image")
def get_chart_image(chart_name: str):
    try:
        return Response(content=AnalysisService().get_chart_image(chart_name), media_type="image/png")
    except KeyError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"없는 그래프입니다: {chart_name}",
        ) from error
    except (FileNotFoundError, ValueError) as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="분석 그래프를 그리지 못했습니다.",
        ) from error


@router.post("/session", response_model=SeoulSessionResponse)
def receive_session(session: SeoulSessionRequest):
    try:
        return SeoulService().receive_session(session)
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        ) from error
    except (FileNotFoundError, KeyError) as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="배분 계산에 필요한 데이터 파일을 읽지 못했습니다.",
        ) from error
