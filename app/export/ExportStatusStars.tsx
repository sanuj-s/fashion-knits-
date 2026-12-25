const OUTER_RADIUS = 38;
const INNER_RADIUS = OUTER_RADIUS * 0.382;

function createFivePointStarPath(centerX: number, centerY: number) {
  const points = Array.from({ length: 10 }, (_, index) => {
    const angle = ((index * 36 - 90) * Math.PI) / 180;
    const radius = index % 2 === 0 ? OUTER_RADIUS : INNER_RADIUS;
    const x = centerX + Math.cos(angle) * radius;
    const y = centerY + Math.sin(angle) * radius;
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  });

  return `M${points.join(' L')}Z`;
}

export const EXPORT_STATUS_STAR_PATHS = [
  createFivePointStarPath(150, 200),
  createFivePointStarPath(250, 200),
] as const;

export function ExportStatusStars({
  className,
  starClassName,
}: {
  className: string;
  starClassName: string;
}) {
  return (
    <svg
      className={className}
      viewBox="110 160 180 80"
      aria-hidden="true"
      focusable="false"
    >
      {EXPORT_STATUS_STAR_PATHS.map((path, index) => (
        <path key={index} className={starClassName} d={path} />
      ))}
    </svg>
  );
}
