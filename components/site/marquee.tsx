import { cn } from "@/lib/utils";

export function Marquee({
  items,
  className,
  tone = "cream",
}: {
  items: string[];
  className?: string;
  tone?: "cream" | "dark";
}) {
  const row = [...items, ...items];
  const cream = tone === "cream";
  return (
    <div
      className={cn(
        "group relative flex overflow-hidden py-5 md:py-6",
        cream ? "bg-cream text-ink" : "border-y border-line bg-panel/40 text-fg",
        className,
      )}
    >
      <div className="flex w-max shrink-0 animate-marquee items-center gap-7 pr-7 group-hover:[animation-play-state:paused] md:gap-10 md:pr-10">
        {row.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="flex items-center gap-7 text-[clamp(1.35rem,2.9vw,2.6rem)] leading-none font-semibold tracking-[-0.04em] whitespace-nowrap uppercase md:gap-10"
          >
            {item}
            <span className={cream ? "text-plum" : "text-accent"} aria-hidden>
              ✦
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
