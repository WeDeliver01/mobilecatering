import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "./auth";

// Server actions are callable by POSTing to any page, so the /admin middleware
// alone does not protect them. Every admin action must call this first.
export async function requireAdmin(): Promise<void> {
  const secret = process.env.SESSION_SECRET;
  const ok = !!secret && (await verifySessionToken(cookies().get(SESSION_COOKIE)?.value, secret));
  if (!ok) throw new Error("Not signed in as admin.");
}
