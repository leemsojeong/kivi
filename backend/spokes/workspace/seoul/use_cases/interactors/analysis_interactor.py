import io
from collections.abc import Callable

import matplotlib
import pandas as pd
import seaborn as sns
from matplotlib.figure import Figure

from ..dtos.cctv_dto import ChartInfo
from .cctv_interactor import CctvInteractor
from ...adapter.outbound.repository.crime_repository import CRIME_FILE

# 한글이 깨지지 않도록 맑은 고딕을 쓰고, 음수 부호가 네모로 나오지 않게 한다.
matplotlib.rcParams["font.family"] = "Malgun Gothic"
matplotlib.rcParams["axes.unicode_minus"] = False

CRIME_YEAR = 2021
CRIME_TYPES = ["강간·강제추행", "강도", "살인", "절도", "폭력"]
TOTAL_COLUMN = "종합"
REGRESSION_SEED = 0  # regplot 신뢰구간(부트스트랩) 재현용 시드

ChartResult = tuple[str, Callable[[], Figure]]


class AnalysisInteractor:
    def __init__(self):
        pass

    # ---------- 데이터 ----------

    def _district_frame(self) -> pd.DataFrame:
        """SeoulModel 목록을 표로 바꾸고 검거율·인구 대비 지표를 더한다."""
        district_df = pd.DataFrame(
            [
                {
                    "district": seoul_model.district,
                    "cctv_count": seoul_model.cctv_count,
                    "crime_count": seoul_model.crime_count,
                    "arrest_count": seoul_model.arrest_count,
                    "population": seoul_model.population,
                }
                for seoul_model in CctvInteractor().get_seoul_models()
            ]
        )
        district_df["arrest_rate"] = district_df["arrest_count"] / district_df["crime_count"] * 100
        district_df["cctv_per_1k_people"] = district_df["cctv_count"] / district_df["population"] * 1000
        district_df["crime_per_10k_people"] = district_df["crime_count"] / district_df["population"] * 10000
        return district_df

    def _crime_type_frames(self) -> tuple[pd.DataFrame, pd.DataFrame]:
        """crime.csv의 2021년 자료를 (구 × 범죄 유형) 발생 건수 표와 검거 건수 표로 만든다."""
        crime_df = pd.read_csv(CRIME_FILE, encoding="utf-8-sig", skiprows=[1])
        crime_df = crime_df[crime_df["기준년"] == CRIME_YEAR]
        occurrence_df = crime_df.pivot(index="시군구", columns="범죄별", values="발생(건)")[CRIME_TYPES]
        arrest_df = crime_df.pivot(index="시군구", columns="범죄별", values="검거(건)")[CRIME_TYPES]
        return occurrence_df, arrest_df

    # ---------- 그리기 도우미 ----------

    def _regression_pair(
        self, district_df: pd.DataFrame, pairs: list[tuple[str, str, str, str]]
    ) -> Callable[[], Figure]:
        """(x 컬럼, y 컬럼, x 이름, y 이름) 두 쌍을 좌우 산점도 + 회귀선으로 그린다."""

        def draw() -> Figure:
            figure = Figure(figsize=(10, 4.2), dpi=120)
            axes = figure.subplots(1, 2)
            for ax, (x_column, y_column, x_label, y_label) in zip(axes, pairs):
                r = district_df[x_column].corr(district_df[y_column])
                sns.regplot(data=district_df, x=x_column, y=y_column, ax=ax, seed=REGRESSION_SEED)
                ax.set_title(f"r = {r:+.2f}", fontsize=10)
                ax.set_xlabel(x_label)
                ax.set_ylabel(y_label)
            figure.tight_layout()
            return figure

        return draw

    def _heatmap(
        self, table: pd.DataFrame, colorbar_label: str, fmt: str, vmax: float | None = None
    ) -> Callable[[], Figure]:
        def draw() -> Figure:
            figure = Figure(figsize=(7, 9), dpi=120)
            ax = figure.subplots()
            sns.heatmap(
                table,
                ax=ax,
                annot=True,
                fmt=fmt,
                vmin=0,
                vmax=vmax,
                linewidths=0.5,
                cbar_kws={"label": colorbar_label, "shrink": 0.6},
            )
            ax.set_xlabel("")
            ax.set_ylabel("")
            figure.tight_layout()
            return figure

        return draw

    # ---------- 범죄 상관관계 ----------

    def _crime_type_relation(self) -> ChartResult:
        occurrence_df, _ = self._crime_type_frames()
        corr = occurrence_df.corr()
        pairs = [
            (corr.loc[a, b], a, b)
            for i, a in enumerate(CRIME_TYPES)
            for b in CRIME_TYPES[i + 1 :]
        ]
        strongest = max(pairs)
        weakest = min(pairs)
        description = (
            f"25개 구의 유형별 발생 건수({CRIME_YEAR}년) 상관계수입니다. "
            f"가장 강한 관계는 {strongest[1]}–{strongest[2]}({strongest[0]:+.2f}), "
            f"가장 약한 관계는 {weakest[1]}–{weakest[2]}({weakest[0]:+.2f})입니다."
        )

        def draw() -> Figure:
            figure = Figure(figsize=(6.5, 5.2), dpi=120)
            ax = figure.subplots()
            sns.heatmap(
                corr, ax=ax, annot=True, fmt=".2f", vmin=-1, vmax=1, cmap="RdBu_r", square=True,
                linewidths=0.5, cbar_kws={"label": "상관계수"},
            )
            ax.set_xlabel("")
            ax.set_ylabel("")
            ax.tick_params(axis="y", rotation=0)
            figure.tight_layout()
            return figure

        return description, draw

    def _population_cctv_occurrence(self) -> ChartResult:
        district_df = self._district_frame()
        r_population = district_df["population"].corr(district_df["crime_count"])
        r_cctv = district_df["cctv_count"].corr(district_df["crime_count"])
        description = (
            f"인구와 5대 범죄 발생 건수의 상관계수는 {r_population:+.2f}, "
            f"CCTV 대수와 발생 건수의 상관계수는 {r_cctv:+.2f}입니다."
        )
        return description, self._regression_pair(
            district_df,
            [
                ("population", "crime_count", "인구 (명)", "발생 건수"),
                ("cctv_count", "crime_count", "CCTV (대)", "발생 건수"),
            ],
        )

    def _population_cctv_arrest_rate(self) -> ChartResult:
        district_df = self._district_frame()
        r_population = district_df["population"].corr(district_df["arrest_rate"])
        r_cctv = district_df["cctv_count"].corr(district_df["arrest_rate"])
        description = (
            f"인구와 검거율의 상관계수는 {r_population:+.2f}, "
            f"CCTV 대수와 검거율의 상관계수는 {r_cctv:+.2f}입니다."
        )
        return description, self._regression_pair(
            district_df,
            [
                ("population", "arrest_rate", "인구 (명)", "검거율 (%)"),
                ("cctv_count", "arrest_rate", "CCTV (대)", "검거율 (%)"),
            ],
        )

    def _population_adjustment(self) -> ChartResult:
        district_df = self._district_frame()
        r_raw = district_df["cctv_count"].corr(district_df["crime_count"])
        r_adjusted = district_df["cctv_per_1k_people"].corr(district_df["crime_per_10k_people"])
        description = (
            f"CCTV 대수와 5대 범죄 발생 건수의 상관계수는 {r_raw:+.2f}입니다. "
            f"인구 1천 명당 CCTV 대수와 1만 명당 발생 건수로 바꾸면 {r_adjusted:+.2f}입니다."
        )
        return description, self._regression_pair(
            district_df,
            [
                ("cctv_count", "crime_count", "CCTV (대)", "발생 건수"),
                ("cctv_per_1k_people", "crime_per_10k_people", "인구 1천 명당 CCTV (대)", "인구 1만 명당 발생 건수"),
            ],
        )

    # ---------- 유형별 히트맵 ----------

    def _type_arrest_rate(self) -> ChartResult:
        occurrence_df, arrest_df = self._crime_type_frames()
        # 발생이 0건인 칸은 검거율을 계산할 수 없어 빈칸(NaN)으로 둔다.
        rate_df = arrest_df / occurrence_df.where(occurrence_df > 0)
        rate_df[TOTAL_COLUMN] = arrest_df.sum(axis=1) / occurrence_df.sum(axis=1)
        rate_df = rate_df.sort_values(TOTAL_COLUMN, ascending=False)
        description = (
            "유형별 검거 건수를 발생 건수로 나눈 값입니다. 1.00이면 발생한 만큼 검거했다는 뜻이며 "
            "밝을수록 검거율이 높습니다(1.00을 넘는 칸은 가장 밝게 표시). "
            "종합은 5대 범죄 전체 검거율이며 이 값이 큰 구부터 정렬했습니다."
        )
        return description, self._heatmap(rate_df, "검거율", ".2f", vmax=1.0)

    def _type_occurrence_index(self) -> ChartResult:
        occurrence_df, _ = self._crime_type_frames()
        index_df = occurrence_df / occurrence_df.max()
        index_df[TOTAL_COLUMN] = index_df.mean(axis=1)
        index_df = index_df.sort_values(TOTAL_COLUMN, ascending=False)
        description = (
            "유형별 최댓값을 1로 두고 밝을수록 발생 건수가 많게 표시했습니다. "
            "종합은 다섯 지수의 단순 평균이며 이 값이 큰 구부터 정렬했습니다."
        )
        return description, self._heatmap(index_df, "상대 발생 지수", ".2f")

    # ---------- 공개 메서드 ----------

    def _charts(self) -> dict[str, tuple[str, str, Callable[[], ChartResult]]]:
        """chart_name → (탭 그룹, 탭 이름, 만드는 메서드). 화면의 탭 순서와 같다."""
        return {
            "crime_type_relation": ("correlation", "범죄 유형 간 관계", self._crime_type_relation),
            "population_cctv_occurrence": ("correlation", "인구·CCTV와 발생", self._population_cctv_occurrence),
            "population_cctv_arrest_rate": ("correlation", "인구·CCTV와 검거율", self._population_cctv_arrest_rate),
            "population_adjustment": ("correlation", "인구 보정 전후", self._population_adjustment),
            "type_arrest_rate": ("heatmap", "유형별 검거율", self._type_arrest_rate),
            "type_occurrence_index": ("heatmap", "유형별 발생 지수", self._type_occurrence_index),
        }

    def get_chart_infos(self) -> list[ChartInfo]:
        return [
            ChartInfo(chart_name=chart_name, group=group, title=title, description=make()[0])
            for chart_name, (group, title, make) in self._charts().items()
        ]

    def get_chart_image(self, chart_name: str) -> bytes:
        charts = self._charts()
        if chart_name not in charts:
            raise KeyError(chart_name)
        _, draw = charts[chart_name][2]()
        buffer = io.BytesIO()
        draw().savefig(buffer, format="png")
        return buffer.getvalue()
