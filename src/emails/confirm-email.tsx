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
  Section,
  Tailwind,
  Text,
} from "@react-email/components";

type ConfirmEmailProps = {
  email: string;
  confirmUrl: string;
  manageUrl?: string;
};

export function ConfirmEmail({ email, confirmUrl, manageUrl }: ConfirmEmailProps) {
  return (
    <Html lang="ko">
      <Head />
      <Preview>한 번만 더 — 이메일 구독을 확인해주세요.</Preview>
      <Tailwind>
        <Body className="bg-neutral-50 font-sans">
          <Container className="mx-auto my-10 max-w-xl rounded-lg bg-white p-10">
            <Section>
              <Text className="m-0 font-mono text-xs tracking-[0.2em] text-[#0066FF]">
                WALLBRIEF
              </Text>
              <Heading className="mt-4 mb-0 text-2xl font-semibold text-neutral-900">
                이메일 구독을 확인해주세요
              </Heading>
            </Section>

            <Section className="mt-6">
              <Text className="text-base leading-relaxed text-neutral-700">
                {email} 주소로 WallBrief 구독 요청이 접수되었습니다. 아래 버튼을 눌러 구독을
                확정해주세요. 확인이 완료되면 다음 영업일 아침부터 브리핑이 발송됩니다.
              </Text>
            </Section>

            <Section className="mt-6">
              <Button
                href={confirmUrl}
                className="rounded-md bg-[#0066FF] px-6 py-3 text-sm font-semibold text-white"
              >
                구독 확인
              </Button>
            </Section>

            <Section className="mt-6">
              <Text className="text-sm leading-relaxed text-neutral-600">
                버튼이 동작하지 않으면 아래 링크를 브라우저에 붙여넣어 주세요.
              </Text>
              <Text className="text-xs break-all text-neutral-500">
                <Link href={confirmUrl} className="text-neutral-600 underline">
                  {confirmUrl}
                </Link>
              </Text>
            </Section>

            <Hr className="my-8 border-neutral-200" />

            {manageUrl && (
              <Section>
                <Text className="text-xs leading-relaxed text-neutral-500">
                  관심 카테고리·수신 빈도는{" "}
                  <Link href={manageUrl} className="text-neutral-600 underline">
                    환경설정 페이지
                  </Link>
                  에서 언제든지 바꿀 수 있습니다.
                </Text>
              </Section>
            )}

            <Section>
              <Text className="text-xs leading-relaxed text-neutral-500">
                본인이 구독을 요청하지 않았다면 이 메일을 무시하셔도 됩니다. 확인하지 않으면 어떠한
                메일도 추가로 발송되지 않습니다.
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}

export default ConfirmEmail;
