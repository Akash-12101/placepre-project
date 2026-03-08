import { useEffect, useRef, useState } from 'react';
import './ScoreGauge.css';

export default function ScoreGauge({ score = 0, size = 180, label = 'Score', maxScore = 100 }) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const circleRef = useRef(null);
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const percent = Math.min(score, maxScore) / maxScore;
  const offset = circumference * (1 - percent);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score), 200);
    return () => clearTimeout(timer);
  }, [score]);

  const getColor = (val) => {
    if (val >= 80) return '#34d399';
    if (val >= 60) return '#10b981';
    if (val >= 40) return '#fbbf24';
    return '#f87171';
  };

  return (
    <div className="score-gauge" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke="rgba(90, 125, 90, 0.15)"
          strokeWidth="10"
        />
        <circle
          ref={circleRef}
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke={getColor(score)}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="gauge-progress"
          style={{
            filter: `drop-shadow(0 0 8px ${getColor(score)}40)`,
            transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.5s ease'
          }}
        />
      </svg>
      <div className="gauge-content">
        <span className="gauge-value" style={{ color: getColor(score) }}>
          {Math.round(animatedScore)}
        </span>
        <span className="gauge-label">{label}</span>
      </div>
    </div>
  );
}
