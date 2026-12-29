import type { Metadata } from "next";
import { LoginPanel } from "@/app/(store)/login/login-panel";
import { isDatabaseConfigured } from "@/lib/config";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in with Google to reserve cars, motorcycles and parts at Aurelia Motorworks.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const next = rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/account";

  const session = await getSession();

  const missing: string[] = [];
  if (!isDatabaseConfigured()) missing.push("DATABASE_URL");
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    missing.push("GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET");
  }
  const secret = process.env.BETTER_AUTH_SECRET ?? "";
  if (secret.length < 32 || secret.includes("replace-with")) missing.push("BETTER_AUTH_SECRET (32+ characters)");

  return (
    <LoginPanel
      next={next}
      ready={missing.length === 0}
      missing={missing}
      signedInName={session?.user.name ?? null}
      signedInEmail={session?.user.email ?? null}
    />
  );
}
