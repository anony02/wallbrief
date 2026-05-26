import type { Article, Briefing, MarketSnapshot } from "@/lib/db/schema";

const marketSnapshot: MarketSnapshot = {
  indices: [
    { name: "S&P 500", value: "5,321.41", change: "+0.82%", positive: true },
    { name: "NASDAQ", value: "16,742.39", change: "+1.24%", positive: true },
    { name: "DOW", value: "39,512.13", change: "-0.15%", positive: false },
    { name: "VIX", value: "13.42", change: "-2.1%", positive: false },
  ],
  sectors: [
    { name: "기술", ticker: "XLK", change: "+1.8%", positive: true },
    { name: "금융", ticker: "XLF", change: "+0.4%", positive: true },
    { name: "헬스케어", ticker: "XLV", change: "+0.2%", positive: true },
    { name: "에너지", ticker: "XLE", change: "-1.8%", positive: false },
    { name: "소비재", ticker: "XLY", change: "+0.6%", positive: true },
    { name: "유틸리티", ticker: "XLU", change: "-0.3%", positive: false },
  ],
};

const today = "2026-05-26";

export const mockBriefing: Briefing = {
  id: "00000000-0000-0000-0000-000000000001",
  briefingDate: today,
  summary:
    "연준 인플레이션 둔화 신호에 기술주 강세. NVIDIA 실적 호조로 AI 섹터 상승, 에너지주는 유가 하락으로 약세. 시장은 6월 금리 인하 기대를 반영하며 위험자산 선호 분위기.",
  marketSnapshot,
  tags: ["매크로", "실적", "AI", "금리"],
  publishedAt: new Date(`${today}T07:00:00+09:00`),
  createdAt: new Date(`${today}T07:00:00+09:00`),
};

export const mockArticles: Article[] = [
  {
    id: "00000000-0000-0000-0000-000000000101",
    briefingId: mockBriefing.id,
    slug: "fed-inflation-signals",
    category: "연준",
    title: "파월 의장, 인플레이션 둔화 신호 재확인",
    excerpt:
      "핵심 PCE 2.6%로 하락. 6월 FOMC에서 금리 동결 가능성 높아지며 시장은 9월 인하 68% 확률 반영.",
    body: "연준 의장 제롬 파월은 최근 연설에서 인플레이션이 목표에 근접하고 있다고 밝혔습니다...",
    sentiment: "positive",
    sortOrder: 1,
    keyTakeaways: [
      "핵심 PCE 2.6%로 하락",
      "9월 금리 인하 확률 68%",
      "기술주·성장주 강세",
    ],
    relatedTickers: [],
    createdAt: new Date(`${today}T07:00:00+09:00`),
  },
  {
    id: "00000000-0000-0000-0000-000000000102",
    briefingId: mockBriefing.id,
    slug: "nvidia-q1-earnings",
    category: "실적",
    title: "NVIDIA, Q1 매출 전망 상회 — AI 수요 지속",
    excerpt:
      "데이터센터 매출 +409% YoY. 가이던스 상향에 NVDA +8.2%, 반도체 ETF SOXX 동반 상승.",
    body: "NVIDIA는 1분기 매출 260억 달러를 기록, 시장 컨센서스를 7% 상회했습니다...",
    sentiment: "positive",
    sortOrder: 2,
    keyTakeaways: [
      "Q1 매출 $26B, 컨센서스 +7% 상회",
      "데이터센터 YoY +409%",
      "2Q 가이던스 $28B — NVDA +8.2%",
    ],
    relatedTickers: [
      { symbol: "NVDA", price: "$892.50", change: "+8.2%", positive: true },
      { symbol: "AMD", price: "$162.30", change: "+3.1%", positive: true },
      { symbol: "SOXX", price: "$245.80", change: "+2.4%", positive: true },
    ],
    createdAt: new Date(`${today}T07:00:00+09:00`),
  },
  {
    id: "00000000-0000-0000-0000-000000000103",
    briefingId: mockBriefing.id,
    slug: "april-jobs-report",
    category: "매크로",
    title: "미국 4월 고용, 예상 하회 — 노동시장 냉각",
    excerpt:
      "비농업 고용 +17.5만(예상 +24만). 실업률 3.9% 유지. 금리 인하 기대와 함께 채권 수익률 하락.",
    body: "4월 비농업 고용이 시장 예상을 하회하며 노동시장 냉각 신호가 이어졌습니다...",
    sentiment: "neutral",
    sortOrder: 3,
    keyTakeaways: [],
    relatedTickers: [],
    createdAt: new Date(`${today}T07:00:00+09:00`),
  },
  {
    id: "00000000-0000-0000-0000-000000000104",
    briefingId: mockBriefing.id,
    slug: "china-tariff-review",
    category: "정책",
    title: "트럼프 행정부, 중국 관세 10%p 인하 검토",
    excerpt:
      "무역 긴장 완화 기대에 아시아 ADR 상승. Apple·Tesla 등 중국 노출 대형주 반등.",
    body: "미국 행정부가 중국산 수입품 관세 인하를 검토한다는 보도가 나오면서...",
    sentiment: "positive",
    sortOrder: 4,
    keyTakeaways: [],
    relatedTickers: [],
    createdAt: new Date(`${today}T07:00:00+09:00`),
  },
  {
    id: "00000000-0000-0000-0000-000000000105",
    briefingId: mockBriefing.id,
    slug: "oil-decline-energy-weak",
    category: "섹터",
    title: "유가 하락, 에너지주 약세 — WTI $72대",
    excerpt:
      "OPEC+ 증산 우려. XLE -1.8%, Exxon·Chevron 하락. 소비재·기술주로 자금 이동.",
    body: "국제유가가 하락하면서 에너지 섹터가 약세를 보였습니다...",
    sentiment: "negative",
    sortOrder: 5,
    keyTakeaways: [],
    relatedTickers: [],
    createdAt: new Date(`${today}T07:00:00+09:00`),
  },
];

export const mockArchiveBriefings: Array<
  Briefing & { headline: string; indexChange: string }
> = [
  {
    ...mockBriefing,
    headline: "연준 인플레이션 둔화·NVIDIA 실적 호조",
    indexChange: "S&P +0.82%",
  },
  {
    id: "00000000-0000-0000-0000-000000000002",
    briefingDate: "2026-05-23",
    summary: "비농업 고용 예상 하회. 금리 인하 베팅 강화.",
    marketSnapshot,
    tags: ["매크로", "고용"],
    publishedAt: new Date("2026-05-23T07:00:00+09:00"),
    createdAt: new Date("2026-05-23T07:00:00+09:00"),
    headline: "고용 둔화·채권 수익률 하락",
    indexChange: "S&P +0.31%",
  },
  {
    id: "00000000-0000-0000-0000-000000000003",
    briefingDate: "2026-05-22",
    summary: "무역 긴장 완화 기대. ADR 반등.",
    marketSnapshot,
    tags: ["정책", "무역"],
    publishedAt: new Date("2026-05-22T07:00:00+09:00"),
    createdAt: new Date("2026-05-22T07:00:00+09:00"),
    headline: "트럼프 관세 완화 검토·중국 ADR 반등",
    indexChange: "NDX +1.1%",
  },
  {
    id: "00000000-0000-0000-0000-000000000004",
    briefingDate: "2026-05-21",
    summary: "파월, 인하 서두르지 않을 것 경고.",
    marketSnapshot,
    tags: ["연준", "FOMC"],
    publishedAt: new Date("2026-05-21T07:00:00+09:00"),
    createdAt: new Date("2026-05-21T07:00:00+09:00"),
    headline: "FOMC 의사록 공개·동결 유지",
    indexChange: "S&P -0.12%",
  },
];
