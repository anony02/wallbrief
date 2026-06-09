import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Row,
  Column,
  Section,
  Tailwind,
  Text,
} from "@react-email/components";

import type { MarketIndex } from "@/lib/db/schema";

export type DailyBriefingArticle = {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
};

export type DailyBriefingEvent = {
  /** Display date, e.g. "6/16 (화)". */
  date: string;
  /** Ticker or macro event name. */
  label: string;
  isFomc: boolean;
  /** "장전"/"장후"/"장중" or null. */
  session: string | null;
  /** Preformatted consensus estimate, e.g. "EPS $1.23 · 매출 $88.5B", or null. */
  estimate: string | null;
};

export type DailyBriefingProps = {
  formattedDate: string;
  summary: string;
  indices: MarketIndex[];
  articles: DailyBriefingArticle[];
  events: DailyBriefingEvent[];
  briefingUrl: string;
  articleUrl: (slug: string) => string;
  manageUrl: string;
  unsubscribeUrl: string;
};

export function DailyBriefing({
  formattedDate,
  summary,
  indices,
  articles,
  events,
  briefingUrl,
  articleUrl,
  manageUrl,
  unsubscribeUrl,
}: DailyBriefingProps) {
  return (
    <Html lang="ko">
      <Head />
      <Preview>{`${formattedDate} 미국 증시 브리핑 — ${summary.slice(0, 80)}`}</Preview>
      <Tailwind>
        <Body className="bg-neutral-50 font-sans">
          <Container className="mx-auto my-10 max-w-xl rounded-lg bg-white p-10">
            <Section>
              <Text className="m-0 font-mono text-xs tracking-[0.2em] text-[#0066FF]">
                WALLBRIEF
              </Text>
              <Heading className="mt-4 mb-0 text-2xl font-semibold text-neutral-900">
                {formattedDate} 미국 증시 브리핑
              </Heading>
            </Section>

            <Section className="mt-6">
              <Text className="text-base leading-relaxed text-neutral-700">{summary}</Text>
            </Section>

            {indices.length > 0 && (
              <Section className="mt-6 rounded-md bg-neutral-50 p-4">
                <Row>
                  {indices.slice(0, 3).map((index) => (
                    <Column key={index.name} className="text-center">
                      <Text className="m-0 text-xs text-neutral-500">{index.name}</Text>
                      <Text className="m-0 text-sm font-semibold text-neutral-900">
                        {index.value}
                      </Text>
                      <Text
                        className={`m-0 text-xs font-medium ${
                          index.positive ? "text-emerald-600" : "text-red-600"
                        }`}
                      >
                        {index.change}
                      </Text>
                    </Column>
                  ))}
                </Row>
              </Section>
            )}

            {events.length > 0 && (
              <Section className="mt-6 rounded-md border border-neutral-200 p-4">
                <Text className="m-0 mb-3 font-mono text-[11px] tracking-[0.2em] text-[#0066FF]">
                  이번 주 일정
                </Text>
                {events.map((event, index) => (
                  <Row key={index} className={index > 0 ? "mt-2" : undefined}>
                    <Column className="w-20 align-top">
                      <Text className="m-0 font-mono text-xs text-neutral-500">{event.date}</Text>
                    </Column>
                    <Column className="align-top">
                      <Text
                        className={`m-0 text-sm ${
                          event.isFomc ? "font-semibold text-amber-600" : "text-neutral-800"
                        }`}
                      >
                        {event.label}
                        {event.session ? ` · ${event.session}` : ""}
                      </Text>
                      {event.estimate && (
                        <Text className="m-0 font-mono text-xs text-neutral-500">
                          {event.estimate}
                        </Text>
                      )}
                    </Column>
                  </Row>
                ))}
              </Section>
            )}

            <Hr className="my-8 border-neutral-200" />

            <Section>
              {articles.map((article) => (
                <Section key={article.slug} className="mb-6">
                  <Text className="m-0 font-mono text-xs tracking-wider text-[#0066FF] uppercase">
                    {article.category}
                  </Text>
                  <Link
                    href={articleUrl(article.slug)}
                    className="text-lg font-semibold text-neutral-900 no-underline"
                  >
                    {article.title}
                  </Link>
                  <Text className="mt-1 mb-0 text-sm leading-relaxed text-neutral-600">
                    {article.excerpt}
                  </Text>
                </Section>
              ))}
            </Section>

            <Section className="mt-2">
              <Button
                href={briefingUrl}
                className="rounded-md bg-[#0066FF] px-6 py-3 text-sm font-semibold text-white"
              >
                전체 브리핑 보기
              </Button>
            </Section>

            <Hr className="my-8 border-neutral-200" />

            <Section>
              <Text className="text-xs leading-relaxed text-neutral-500">
                관심 카테고리·수신 빈도는{" "}
                <Link href={manageUrl} className="text-neutral-600 underline">
                  환경설정 페이지
                </Link>
                에서 바꿀 수 있습니다. 더 이상 받고 싶지 않다면{" "}
                <Link href={unsubscribeUrl} className="text-neutral-600 underline">
                  구독 해지
                </Link>
                를 눌러주세요.
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}

export default DailyBriefing;
