import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Tailwind,
  Text,
} from "@react-email/components";

type WelcomeEmailProps = {
  email: string;
  siteUrl: string;
};

export function WelcomeEmail({ email, siteUrl }: WelcomeEmailProps) {
  const unsubscribeUrl = `${siteUrl}/unsubscribe?email=${encodeURIComponent(email)}`;

  return (
    <Html lang="ko">
      <Head />
      <Preview>매일 아침 미국 주식 브리핑을 보내드립니다.</Preview>
      <Tailwind>
        <Body className="bg-neutral-50 font-sans">
          <Container className="mx-auto my-10 max-w-xl rounded-lg bg-white p-10">
            <Section>
              <Text className="m-0 font-mono text-xs tracking-[0.2em] text-[#0066FF]">
                WALLBRIEF
              </Text>
              <Heading className="mt-4 mb-0 text-2xl font-semibold text-neutral-900">
                구독해주셔서 감사합니다
              </Heading>
            </Section>

            <Section className="mt-6">
              <Text className="text-base leading-relaxed text-neutral-700">
                매일 아침 7시(KST), 미국 증시의 핵심 뉴스를 AI가 요약해 보내드립니다.
                Fed·실적·빅테크 흐름을 5분이면 따라잡을 수 있어요.
              </Text>
              <Text className="text-base leading-relaxed text-neutral-700">
                첫 브리핑은 내일 아침에 도착합니다. 그동안 지난 브리핑을{" "}
                <Link href={`${siteUrl}/archive`} className="text-[#0066FF] underline">
                  아카이브
                </Link>
                에서 확인해보세요.
              </Text>
            </Section>

            <Hr className="my-8 border-neutral-200" />

            <Section>
              <Text className="text-xs leading-relaxed text-neutral-500">
                이 메일은 {email} 주소로 발송되었습니다. 더 이상 받고 싶지 않다면{" "}
                <Link href={unsubscribeUrl} className="text-neutral-600 underline">
                  구독 해지
                </Link>
                를 클릭하세요.
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}

export default WelcomeEmail;
