import { useEffect, useRef, useState } from "react";

const HEART_PATH =
  "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

function HeartSvg({ id, full }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id={`heart-grad-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff6b81" />
          <stop offset="100%" stopColor="#e11d48" />
        </linearGradient>
      </defs>

      <path
        d={HEART_PATH}
        fill={full ? `url(#heart-grad-${id})` : "#d9dee7"}
        stroke={full ? "#9f1239" : "#b8c0cc"}
        strokeWidth="1"
        strokeLinejoin="round"
      />

      {/* glossy highlight */}
      {full && (
        <ellipse
          cx="7.6"
          cy="7.2"
          rx="2.6"
          ry="1.5"
          fill="#fff"
          opacity="0.55"
          transform="rotate(-35 7.6 7.2)"
        />
      )}
    </svg>
  );
}

export default function Lives({ lives, max = 5 }) {
  const previousLives = useRef(lives);
  const [breakingIndex, setBreakingIndex] = useState(null);

  useEffect(() => {
    if (lives < previousLives.current) {
      // the heart at index `lives` is the one that was just lost
      setBreakingIndex(lives);
      const timer = setTimeout(() => setBreakingIndex(null), 800);
      previousLives.current = lives;
      return () => clearTimeout(timer);
    }

    setBreakingIndex(null);
    previousLives.current = lives;
  }, [lives]);

  const danger = lives === 1;

  return (
    <div
      className={`lives ${danger ? "lives-danger" : ""}`}
      role="status"
      aria-label={`${lives} of ${max} lives remaining`}
    >
      {Array.from({ length: max }, (_, index) => {
        const isFull = index < lives;
        const isBreaking = index === breakingIndex;

        return (
          <span
            key={index}
            className={`heart ${isFull ? "heart-full" : "heart-empty"}`}
            style={{ animationDelay: `${index * 0.12}s` }}
          >
            <HeartSvg id={index} full={isFull} />

            {isBreaking && (
              <span className="heart-break">
                <span className="half half-left">
                  <HeartSvg id={`l${index}`} full />
                </span>
                <span className="half half-right">
                  <HeartSvg id={`r${index}`} full />
                </span>
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}