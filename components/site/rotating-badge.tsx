export function RotatingBadge({
  text = "CARS · MOTORCYCLES · PARTS · AURELIA · ",
  className,
}: {
  text?: string;
  className?: string;
}) {
  return (
    <div className={className} aria-hidden>
      <svg viewBox="0 0 200 200" className="h-full w-full animate-spin-slow">
        <defs>
          <path id="badge-circle" d="M 100,100 m -74,0 a 74,74 0 1,1 148,0 a 74,74 0 1,1 -148,0" />
        </defs>
        <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeOpacity="0.22" />
        <text fill="currentColor" fontSize="12.5" fontWeight="600" letterSpacing="3.1">
          <textPath href="#badge-circle">{text}</textPath>
        </text>
      </svg>
    </div>
  );
}
