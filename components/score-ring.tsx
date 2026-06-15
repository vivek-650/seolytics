"use client";

interface ScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  className?: string;
  showSlash?: boolean;
}

export function scoreColor(score: number): string {
  if (score >= 80) return "#10b981";
  if (score >= 50) return "#f59e0b";
  return "#ef4444";
}

function colorClass(score: number) {
  if (score >= 80) return "text-emerald-500";
  if (score >= 50) return "text-amber-500";
  return "text-red-500";
}

export function ScoreRing({
  score,
  size = 80,
  strokeWidth = 7,
  label,
  className = "",
  showSlash = true,
}: ScoreRingProps) {
  const r = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference - (Math.min(score, 100) / 100) * circumference;
  const cc = colorClass(score);

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      {/* eslint-disable-next-line react/forbid-dom-props */}
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className={`-rotate-90 ${cc}`}
          aria-hidden="true"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--border)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: "stroke-dashoffset 0.7s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {/* eslint-disable-next-line react/forbid-dom-props */}
          <span
            className={`font-bold leading-none tabular-nums ${cc}`}
            style={{ fontSize: size * 0.24 }}
          >
            {score}
          </span>
          {showSlash && (
            // eslint-disable-next-line react/forbid-dom-props
            <span
              className="text-muted-foreground leading-none"
              style={{ fontSize: size * 0.14 }}
            >
              /100
            </span>
          )}
        </div>
      </div>
      {label && (
        <span className="text-xs text-muted-foreground text-center leading-tight">
          {label}
        </span>
      )}
    </div>
  );
}
