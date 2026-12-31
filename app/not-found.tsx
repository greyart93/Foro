import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-canvas px-6 py-24 text-center text-fg">
      <div className="pointer-events-none absolute inset-0 dotted-grid opacity-30 [mask-image:radial-gradient(60%_60%_at_50%_45%,black,transparent)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[46rem] bg-[radial-gradient(55%_60%_at_50%_0%,rgba(255,255,255,0.08),transparent_72%)]" />
      <div className="relative">
        <span className="eyebrow justify-center">Error 404</span>
        <div className="mt-4 text-[clamp(5rem,18vw,13rem)] leading-[0.8] font-semibold tracking-[-0.07em] text-fg/10">
          404
        </div>
        <h1 className="-mt-6 text-5xl font-semibold tracking-[-0.055em] md:text-7xl">
          This lane <span className="text-fog">ends here.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-md leading-relaxed text-fog">
          The page you were looking for has moved, sold, or never existed. The showroom is still open.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/inventory" className={buttonVariants({ size: "lg" })}>
            <Compass className="size-4" /> Browse inventory
          </Link>
          <Link href="/" className={buttonVariants({ size: "lg", variant: "secondary" })}>
            <ArrowLeft className="size-4" /> Back home
          </Link>
        </div>
      </div>
    </main>
  );
}
