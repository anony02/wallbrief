import { SubscribeInline } from "@/components/subscribe/subscribe-form";

export function SubscribeCta() {
  return (
    <section className="mx-auto max-w-7xl px-6 pb-16 lg:px-16">
      <div className="flex flex-col gap-8 rounded-md bg-[#1a1a1a] px-8 py-12 text-white sm:flex-row sm:items-center sm:justify-between lg:px-16">
        <div>
          <h2 className="font-serif text-2xl font-semibold sm:text-3xl">
            매일 아침, 브리핑을 받아보세요
          </h2>
          <p className="mt-3 text-sm text-neutral-400">
            하루 1회 발송 · 스팸 없음 · 언제든 구독 해지
          </p>
        </div>
        <div className="w-full sm:max-w-md">
          <SubscribeInline />
        </div>
      </div>
    </section>
  );
}
