const PLACEHOLDER_MARKERS = ["user:password@", "ep-example", "placeholder"];

export function isDatabaseConfigured() {
  const url = process.env.DATABASE_URL;
  if (!url || !url.startsWith("postgres")) return false;
  return !PLACEHOLDER_MARKERS.some((marker) => url.includes(marker));
}

export function isGoogleAuthConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function getAdminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function appUrl() {
  return process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
}
