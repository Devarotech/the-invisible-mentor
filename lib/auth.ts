import { createNeonAuth } from "@neon/auth/next/server";

export function auth() {
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;
  if (!baseUrl || !secret || secret.length < 32)
    throw new Error("Authentication unavailable");
  return createNeonAuth({ baseUrl, cookies: { secret, sessionDataTtl: 1 } });
}
export async function identity() {
  const { data, error } = await auth().getSession();
  if (error) throw new Error("Session unavailable");
  return data?.user?.id || null;
}
