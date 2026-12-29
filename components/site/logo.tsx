import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Brand mark used across the storefront and admin.
 * The inner notch uses `--logo-cutout` so it blends with the surface behind it
 * (defaults to the page canvas, override on panel/card backgrounds).
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      width="26"
      height="22"
      viewBox="0 0 26 22"
      fill="none"
      aria-hidden="true"
      className={cn("h-[22px] w-[26px] shrink-0 text-fg", className)}
    >
      <path d="M13 1 25 21H1L13 1Z" fill="currentColor" />
      <path
        d="M9.5 16.5 13 11l3.5 5.5"
        stroke="var(--logo-cutout, var(--color-canvas))"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BrandLogo({
  href = "/",
  subtitle = "MOTORWORKS",
  ariaLabel = "Aurelia Motorworks — home",
  className,
  wordmarkClassName,
  showWordmarkOnMobile = true,
  onClick,
}: {
  href?: string;
  subtitle?: string;
  ariaLabel?: string;
  className?: string;
  wordmarkClassName?: string;
  showWordmarkOnMobile?: boolean;
  onClick?: () => void;
}) {
  const content = (
    <>
      <LogoMark />
      <span
        className={cn(
          "text-[15px] leading-none font-semibold tracking-[-0.02em] text-fg",
          !showWordmarkOnMobile && "hidden sm:block",
          wordmarkClassName,
        )}
      >
        AURELIA
        <span className="mt-1 block text-[8px] font-medium tracking-[0.32em] text-fog">{subtitle}</span>
      </span>
    </>
  );

  if (!href) {
    return <div className={cn("flex shrink-0 items-center gap-2.5", className)}>{content}</div>;
  }

  return (
    <Link href={href} onClick={onClick} aria-label={ariaLabel} className={cn("flex shrink-0 items-center gap-2.5", className)}>
      {content}
    </Link>
  );
}
