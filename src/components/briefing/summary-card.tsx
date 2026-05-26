import { Badge } from "@/components/ui/badge";

type SummaryCardProps = {
  summary: string;
  tags: string[];
};

export function SummaryCard({ summary, tags }: SummaryCardProps) {
  return (
    <div className="rounded-md bg-[#1a1a1a] p-8 text-white shadow-lg dark:bg-neutral-900">
      <p className="font-mono text-[10px] tracking-[0.2em] text-neutral-400">
        TODAY&apos;S SUMMARY
      </p>
      <p className="mt-4 text-[15px] leading-relaxed text-neutral-100">
        {summary}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <Badge
            key={tag}
            variant="outline"
            className="rounded-full border-neutral-600 bg-transparent font-mono text-[10px] text-neutral-400"
          >
            {tag}
          </Badge>
        ))}
      </div>
    </div>
  );
}
