import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-cream px-6 py-24 text-center text-ink">
      <div className="pointer-events-none absolute inset-0 dotted-grid opacity-20" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[34rem] w-[64rem] -translate-x-1/2 rounded-full bg-gold/30 blur-[150px]" />
      <div className="relative">
        <span className="eyebrow-dark justify-center">Error 404</span>
        <div className="mt-4 text-[clamp(5rem,18vw,13rem)] leading-[0.8] font-semibold tracking-[-0.07em] text-plum/25">
          404
        </div>
        <h1 className="-mt-6 text-5xl font-semibold tracking-[-0.055em] md:text-7xl">
          This lane <span className="text-plum">ends here.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-md leading-relaxed text-ink/65">
          The page you were looking for has moved, sold, or never existed. The showroom is still open.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/inventory" className={buttonVariants({ size: "lg" })}>
            <Compass className="size-4" /> Browse inventory
          </Link>
          <Link
            href="/"
            className={buttonVariants({ size: "lg", variant: "secondary" }) + " border-ink/20 bg-transparent text-ink hover:border-ink/50 hover:bg-ink/5"}
          >
            <ArrowLeft className="size-4" /> Back home
          </Link>
        </div>
      </div>
    </main>
  );
}
