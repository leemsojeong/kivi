import { Cctv, Ship, type LucideIcon } from "lucide-react";

export type Project = {
  slug: string;
  href: string;
  category: string;
  title: string;
  description: string;
  tags: string[];
  icon: LucideIcon;
  image?: string;
};

// 새 프로젝트는 이 배열에 항목을 하나 추가하면 메인 페이지에 카드가 생긴다.
// image는 public 폴더 기준 경로(예: "/projects/titanic.png")이며, 없으면 아이콘으로 대신 표시한다.
export const PROJECTS: Project[] = [
  {
    slug: "titanic",
    href: "/titanic",
    category: "머신러닝",
    title: "내가 1912년에 타이타닉에\n탑승했다면 살아남았을까?",
    description:
      "타이타닉 승객의 정보를 바꿔 생존 여부를 모의 예측하고, 머신러닝 모델별 정확도를 비교해 보세요.",
    tags: ["승객 데이터", "생존 예측", "모델 비교"],
    icon: Ship,
  },
  {
    slug: "cctv",
    href: "/cctv",
    category: "데이터 분석",
    title: "내가 서울시장이라면 CCTV\n1,000대를 어디에 배분할까?",
    description:
      "서울시 자치구별 범죄 발생 현황과 경찰서별 검거 지표를 분석하고, Folium으로 지도에 시각화해 보세요.",
    tags: ["Python", "Folium", "공공데이터"],
    icon: Cctv,
  },
];
