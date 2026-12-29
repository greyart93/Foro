import Image from "next/image";
import { cn } from "@/lib/utils";

const isSvg = (src: string) => /\.svg(\?|$)/i.test(src) || src.startsWith("data:");

export function SmartImage({
  src,
  alt,
  fill = true,
  className,
  sizes,
  priority,
}: {
  src: string;
  alt: string;
  fill?: boolean;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (isSvg(src)) {
    // SVGs are served as-is; the Next image optimiser does not process them by default.
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        className={cn(fill && "absolute inset-0 h-full w-full object-cover", className)}
        loading={priority ? "eager" : "lazy"}
        draggable={false}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      sizes={sizes}
      priority={priority}
      className={className}
      draggable={false}
    />
  );
}
