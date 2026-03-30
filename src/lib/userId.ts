/**
 * Simple anonymous user identification via cookies.
 * In production, replace with proper auth (NextAuth, Clerk, etc.)
 */

import { cookies } from "next/headers";
import { randomUUID } from "crypto";

export const USER_COOKIE = "writeai_uid";

export async function getUserIdFromCookies(): Promise<string> {
  const cookieStore = await cookies();
  let userId = cookieStore.get(USER_COOKIE)?.value;
  if (!userId) {
    userId = randomUUID();
  }
  return userId;
}
