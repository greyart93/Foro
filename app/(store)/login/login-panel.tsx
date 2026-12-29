"use client";

import { useState } from "react";
import Link from "next/link";
import { Chrome, Loader2, ShieldCheck, Sparkles } from "lucide-react";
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
    <div className="relative overflow-hidden pt-28 pb-24 md:pt-36 md:pb-32">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[34rem] w-[64rem] -translate-x-1/2 rounded-full bg-grape/30 blur-[150px]" />

      <div className="container-x relative grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <span className="eyebrow">Members&apos; garage</span>
          <h1 className="mt-5 text-[clamp(3.2rem,7.5vw,7rem)] leading-[0.86] font-semibold tracking-[-0.06em]">
            One tap to <span className="text-gradient">your garage.</span>
          </h1>
          <p className="mt-6 max-w-lg leading-relaxed text-fog">
            Sign in with Google to reserve machines, book viewings and follow every order in one place. We never post
            anything, and we only ask for your name, email and photo.
          </p>

          <ul className="mt-10 border-t border-line">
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

        <div className="relative rounded-[2rem] bg-cream p-7 text-ink shadow-[0_50px_120px_-40px_rgba(0,0,0,0.9)] light:shadow-[0_40px_100px_-45px_rgba(8,5,15,0.3)] md:p-9">
          <div className="pointer-events-none absolute inset-0 rounded-[2rem] dotted-grid opacity-[0.16]" />
          <div className="relative">
            <div className="flex items-center gap-2.5">
              <span className="relative flex size-8 items-center justify-center">
                <span className="absolute inset-0 rotate-45 rounded-[9px] border border-plum/70" />
                <span className="size-1.5 rounded-full bg-plum" />
              </span>
              <span className="text-xs font-semibold tracking-[0.24em] uppercase">Aurelia</span>
            </div>

            {signedInEmail ? (
              <div className="mt-8">
                <h2 className="text-3xl font-semibold tracking-[-0.035em]">You&apos;re already signed in</h2>
                <p className="mt-2 text-sm text-ink/65">
                  Signed in as <span className="font-semibold">{signedInName ?? signedInEmail}</span> ({signedInEmail}).
                </p>
                <Link
                  href={next}
                  className={cn(buttonVariants({ size: "lg" }), "mt-6 w-full bg-ink text-cream hover:bg-grape hover:shadow-none")}
                >
                  Continue
                </Link>
              </div>
            ) : (
              <div className="mt-8">
                <h2 className="text-3xl font-semibold tracking-[-0.035em]">Continue with Google</h2>
                <p className="mt-2 text-sm text-ink/65">No passwords to remember. Pick your Google account and you are in.</p>

                <Button
                  size="lg"
                  className="mt-7 w-full bg-ink text-cream hover:bg-grape hover:shadow-none"
                  onClick={handleGoogle}
                  disabled={!ready || loading}
                >
                  {loading ? <Loader2 className="size-4 animate-spin" /> : <Chrome className="size-4" />}
                  {loading ? "Opening Google…" : "Continue with Google"}
                </Button>

                {!ready ? (
                  <div className="mt-5 rounded-2xl border border-amber-700/25 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-950">
                    <div className="font-semibold tracking-[0.14em] uppercase">Google sign-in needs setup</div>
                    <p className="mt-1.5">Add these values to your .env file, then restart the server:</p>
                    <ul className="mt-2 space-y-1 font-mono text-[11px]">
                      {missing.map((item) => (
                        <li key={item}>· {item}</li>
                      ))}
                    </ul>
                    <p className="mt-2">
                      Google Cloud Console → Credentials → OAuth client ID (Web). Authorised redirect URI:{" "}
                      <span className="font-mono">/api/auth/callback/google</span>.
                    </p>
                  </div>
                ) : null}

                {error ? <p className="mt-4 text-sm text-red-700">{error}</p> : null}

                <p className="mt-5 text-center text-[11px] leading-relaxed text-ink/55">
                  By continuing you agree to our fair-use policy. We store only what we need to fulfil your orders.
                </p>
              </div>
            )}

            <div className="mt-7 border-t border-ink/10 pt-5 text-center text-xs text-ink/60">
              Just browsing?{" "}
              <Link href="/inventory" className="font-semibold text-plum hover-line">
                Back to the floor
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
