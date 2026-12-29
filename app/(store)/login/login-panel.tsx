"use client";

import { useState } from "react";
import Link from "next/link";
import { Chrome, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { BrandLogo } from "@/components/site/logo";
import { signIn } from "@/lib/auth-client";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function LoginPanel({
  next,
  ready,
  missing,
  signedInName,
  signedInEmail,
}: {
  next: string;
  ready: boolean;
  missing: string[];
  signedInName: string | null;
  signedInEmail: string | null;
}) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleGoogle() {
    setError(null);
    setLoading(true);
    try {
      const res = await signIn.social({ provider: "google", callbackURL: next });
      if (res?.error) {
        setError(res.error.message ?? "Google sign-in failed. Check your OAuth settings.");
        setLoading(false);
      }
    } catch {
      setError("Google sign-in could not start. Check your connection and OAuth settings.");
      setLoading(false);
    }
  }

  return (
    <div className="relative overflow-hidden pt-24 pb-20 sm:pt-28 md:pt-36 md:pb-32">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[34rem] w-[64rem] -translate-x-1/2 rounded-full bg-grape/30 blur-[150px]" />

      <div className="container-x relative grid grid-cols-1 items-center gap-10 sm:gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="min-w-0">
          <span className="eyebrow">Members&apos; garage</span>
          <h1 className="mt-5 text-[clamp(2.5rem,10vw,7rem)] leading-[0.9] font-semibold tracking-[-0.06em] sm:leading-[0.86]">
            One tap to <span className="text-gradient">your garage.</span>
          </h1>
          <p className="mt-6 max-w-lg leading-relaxed text-fog">
            Sign in with Google to reserve machines, book viewings and follow every order in one place. We never post
            anything, and we only ask for your name, email and photo.
          </p>

          <ul className="mt-8 border-t border-line sm:mt-10">
            {[
              { icon: Sparkles, title: "Reserve in seconds", copy: "Your name and email are filled in for you." },
              { icon: ShieldCheck, title: "One place for orders", copy: "Track each request from pending to delivered." },
            ].map((item, index) => (
              <li key={item.title} className="flex items-start gap-4 border-b border-line py-5">
                <span className="text-[11px] font-semibold text-accent tabular-nums">0{index + 1}</span>
                <item.icon className="mt-0.5 size-4 shrink-0 text-fog" />
                <div>
                  <div className="font-semibold">{item.title}</div>
                  <div className="mt-0.5 text-sm text-fog">{item.copy}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative min-w-0 w-full overflow-hidden rounded-[1.75rem] border border-line-2 bg-panel p-5 text-fg shadow-[0_40px_110px_-50px_rgba(0,0,0,0.9)] [--logo-cutout:var(--color-panel)] sm:rounded-[2rem] sm:p-7 md:p-9 light:shadow-[0_40px_100px_-55px_rgba(8,5,15,0.25)]">
          <div className="pointer-events-none absolute inset-0 dotted-grid opacity-[0.16]" />
          <div className="pointer-events-none absolute -top-24 -right-16 size-56 rounded-full bg-grape/25 blur-[80px]" />
          <div className="relative">
            <BrandLogo href="/" />

            {signedInEmail ? (
              <div className="mt-7 sm:mt-8">
                <h2 className="text-[1.75rem] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-3xl">
                  You&apos;re already signed in
                </h2>
                <p className="mt-2 text-sm break-words text-fog">
                  Signed in as <span className="font-semibold text-fg">{signedInName ?? signedInEmail}</span> ({signedInEmail}).
                </p>
                <Link
                  href={next}
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "mt-6 h-12 w-full bg-fg px-4 text-sm text-canvas hover:bg-grape hover:text-cream hover:shadow-none sm:h-14 sm:px-8 sm:text-base",
                  )}
                >
                  Continue
                </Link>
              </div>
            ) : (
              <div className="mt-7 sm:mt-8">
                <h2 className="text-[1.75rem] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-3xl">
                  Continue with Google
                </h2>
                <p className="mt-2 text-sm text-fog">No passwords to remember. Pick your Google account and you are in.</p>

                <Button
                  size="lg"
                  className="mt-7 h-12 w-full bg-fg px-4 text-sm text-canvas hover:bg-grape hover:text-cream hover:shadow-none sm:h-14 sm:px-8 sm:text-base"
                  onClick={handleGoogle}
                  disabled={!ready || loading}
                >
                  {loading ? <Loader2 className="size-4 animate-spin" /> : <Chrome className="size-4" />}
                  {loading ? "Opening Google…" : "Continue with Google"}
                </Button>

                {!ready ? (
                  <div className="mt-5 rounded-2xl border border-amber-400/25 bg-amber-400/10 p-4 text-xs leading-relaxed text-amber-100 light:border-amber-600/30 light:bg-amber-500/10 light:text-amber-900">
                    <div className="font-semibold tracking-[0.14em] uppercase">Google sign-in needs setup</div>
                    <p className="mt-1.5">Add these values to your .env file, then restart the server:</p>
                    <ul className="mt-2 space-y-1 font-mono text-[11px]">
                      {missing.map((item) => (
                        <li key={item}>· {item}</li>
                      ))}
                    </ul>
                    <p className="mt-2 break-words">
                      Google Cloud Console → Credentials → OAuth client ID (Web). Authorised redirect URI:{" "}
                      <span className="font-mono">/api/auth/callback/google</span>.
                    </p>
                  </div>
                ) : null}

                {error ? <p className="mt-4 text-sm break-words text-red-400 light:text-red-700">{error}</p> : null}

                <p className="mt-5 text-center text-[11px] leading-relaxed text-fog">
                  By continuing you agree to our fair-use policy. We store only what we need to fulfil your orders.
                </p>
              </div>
            )}

            <div className="mt-7 border-t border-line pt-5 text-center text-xs text-fog">
              Just browsing?{" "}
              <Link href="/inventory" className="font-semibold text-accent hover-line">
                Back to the floor
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
