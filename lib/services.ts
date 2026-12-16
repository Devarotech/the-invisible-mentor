// Preview deployments must never fall back to inherited live endpoints.
export function services() {
  const liveAuth = process.env.NEON_AUTH_BASE_URL;
  const liveDb = process.env.DATABASE_URL;
  const preview =
    process.env.VERCEL_ENV === "preview" ||
    (!!process.env.VERCEL && process.env.VERCEL_ENV !== "production");
  const baseUrl = preview ? process.env.PILOT_AUTH_BASE_URL : liveAuth;
  const databaseUrl = preview ? process.env.PILOT_DATABASE_URL : liveDb;
  if (
    !baseUrl ||
    !databaseUrl ||
    !process.env.NEON_AUTH_COOKIE_SECRET ||
    process.env.NEON_AUTH_COOKIE_SECRET.length < 32
  )
    return null;
  try {
    if (preview) {
      const host = (value: string) =>
        new URL(value).hostname.replace("-pooler.", ".");
      if (
        !liveDb ||
        !liveAuth ||
        host(databaseUrl) === host(liveDb) ||
        host(baseUrl) === host(liveAuth)
      )
        return null;
    }
    return { baseUrl, databaseUrl };
  } catch {
    return null;
  }
}
