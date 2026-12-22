from fastapi import APIRouter, HTTPException, Response, status

from ......use_cases.dtos.cctv_dto import ChartInfo, CctvStatus, DistrictAnalysis, DistrictBoundary, DistrictCctv
from ......use_cases.dtos.gmap_dto import PoliceStationLocation
from ......domain.entities.seoul_model import SeoulSessionRequest, SeoulSessionResponse
from ......use_cases.interactors.analysis_interactor import AnalysisInteractor
from ......use_cases.interactors.cctv_interactor import CctvInteractor
from ......use_cases.interactors.seoul_interactor import SeoulInteractor

router = APIRouter(prefix="/cctv")


@router.get("", response_model=CctvStatus)
def get_cctv_status():
    return CctvInteractor().get_status()


@router.get("/districts", response_model=list[DistrictCctv])
def get_district_cctv_counts():
    try:
        return CctvInteractor().get_district_cctv_counts()
    except (FileNotFoundError, KeyError) as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="CCTV 데이터 파일을 읽지 못했습니다.",
        ) from error


@router.get("/analysis", response_model=list[DistrictAnalysis])
def get_district_analysis():
    try:
        return CctvInteractor().get_district_analysis()
    except (FileNotFoundError, KeyError, ValueError, ZeroDivisionError) as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="구별 분석 데이터 파일을 읽지 못했습니다.",
        ) from error


@router.get("/boundaries", response_model=list[DistrictBoundary])
def get_district_boundaries():
    try:
        return CctvInteractor().get_district_boundaries()
    except (FileNotFoundError, KeyError, ValueError) as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="자치구 경계 데이터 파일을 읽지 못했습니다.",
        ) from error


@router.get("/police-stations", response_model=list[PoliceStationLocation])
def get_police_stations():
    try:
        return CctvInteractor().get_police_stations()
    except (FileNotFoundError, KeyError, ValueError) as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="경찰서 위치 데이터 파일을 읽지 못했습니다.",
        ) from error


@router.get("/charts", response_model=list[ChartInfo])
def get_chart_infos():
    try:
        return AnalysisInteractor().get_chart_infos()
    except (FileNotFoundError, KeyError, ValueError) as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="분석 그래프 정보를 만들지 못했습니다.",
        ) from error


@router.get("/charts/{chart_name}/image")
def get_chart_image(chart_name: str):
    try:
        return Response(content=AnalysisInteractor().get_chart_image(chart_name), media_type="image/png")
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
        return SeoulInteractor().receive_session(session)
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
