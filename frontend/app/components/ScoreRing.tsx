interface Props { score: number; size?: number; }

export default function ScoreRing({ score, size = 80 }: Props) {
  const color = score >= 70 ? "#22c55e" : score >= 50 ? "#f59e0b" : "#ef4444";
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} viewBox="0 0 80 80">
        <circle cx="40" cy="40" r={radius} fill="none"
          stroke="#e5e7eb" strokeWidth="8"/>
        <circle cx="40" cy="40" r={radius} fill="none"
          stroke={color} strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 40 40)"
          style={{ transition: "stroke-dashoffset 0.5s ease" }}
        />
        <text x="40" y="45" textAnchor="middle"
          fontSize="16" fontWeight="bold" fill={color}>
          {score.toFixed(0)}
        </text>
      </svg>
      <span className="text-xs text-gray-500 mt-1">Match %</span>
    </div>
  );
}