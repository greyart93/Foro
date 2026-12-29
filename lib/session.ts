import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, type AuthSession } from "@/lib/auth";
import { getAdminEmails, isDatabaseConfigured, isGoogleAuthConfigured } from "@/lib/config";

export async function getSession(): Promise<AuthSession | null> {
  if (!isDatabaseConfigured() || !isGoogleAuthConfigured()) return null;
  try {
    return await auth.api.getSession({ headers: await headers() });
  } catch (error) {
    console.error("[session] could not read session:", error);
    return null;
  }
}

export function isAdminUser(user: { email?: string | null; role?: string | null } | null | undefined) {
  if (!user) return false;
  const admins = getAdminEmails();
  if (user.email && admins.includes(user.email.toLowerCase())) return true;
  return user.role === "admin";
}

export async function requireAdmin(nextPath = "/admin") {
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  if (!isAdminUser(session.user)) redirect("/account?notice=admin-only");
  return session;
}

export async function requireUser(nextPath = "/account") {
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return session;
}
