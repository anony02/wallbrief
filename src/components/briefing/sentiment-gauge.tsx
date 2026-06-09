import { clampScore, sentimentBand } from "@/lib/sentiment";
import { cn } from "@/lib/utils";

type SentimentGaugeProps = {
  score: number;
  className?: string;
};

const CX = 100;
const CY = 100;
const R = 80;

/** Band boundaries as score values; the matching colors come from sentimentBand. */
const SEGMENTS = [
  { from: 0, to: 25, hex: "#ef4444" },
  { from: 25, to: 45, hex: "#fb923c" },
  { from: 45, to: 55, hex: "#fbbf24" },
  { from: 55, to: 75, hex: "#84cc16" },
  { from: 75, to: 100, hex: "#10b981" },
];

/** Map a 0..100 score to a point on the top semicircle (screen coords, y-down). */
function polar(score: number, radius: number) {
  const percent = clampScore(score); // 0..100
  const deg = 180 + (percent / 100) * 180; // 180° (left) → 360° (right)
  const rad = (deg * Math.PI) / 180;
  return {
    x: CX + radius * Math.cos(rad),
    y: CY + radius * Math.sin(rad),
  };
}

function arcPath(from: number, to: number, radius: number) {
  const start = polar(from, radius);
  const end = polar(to, radius);
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 0 1 ${end.x} ${end.y}`;
}

export function SentimentGauge({ score, className }: SentimentGaugeProps) {
  const value = clampScore(score);
  const band = sentimentBand(value);
  const needle = polar(value, R - 8);

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <svg
        viewBox="0 0 200 124"
        className="w-full max-w-sm"
        role="img"
        aria-label={`시장 감정 점수 100점 만점에 ${value}점, ${band.label}`}
      >
        {SEGMENTS.map((seg) => (
          <path
            key={seg.from}
            d={arcPath(seg.from, seg.to, R)}
            fill="none"
            stroke={seg.hex}
            strokeWidth={14}
            strokeLinecap="butt"
          />
        ))}

        {/* needle */}
        <line
          x1={CX}
          y1={CY}
          x2={needle.x}
          y2={needle.y}
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          className="text-foreground"
        />
        <circle cx={CX} cy={CY} r={6} className="fill-foreground" />

        {/* score + band readout */}
        <text
          x={CX}
          y={CY - 28}
          textAnchor="middle"
          className="fill-foreground font-mono text-[26px] font-bold"
        >
          {value}
        </text>
        <text
          x={CX}
          y={CY + 20}
          textAnchor="middle"
          fill={band.hex}
          className="text-[13px] font-semibold"
        >
          {band.label}
        </text>
      </svg>

      <div className="text-muted-foreground mt-1 flex w-full max-w-sm justify-between font-mono text-[10px] tracking-wider">
        <span>공포 0</span>
        <span>100 탐욕</span>
      </div>
    </div>
  );
}
