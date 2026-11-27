import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySession } from "./session";

// Compared against when the email is wrong, so rejection takes equally long (no timing oracle).
const DUMMY_HASH = bcrypt.hashSync("not-the-password", 12);

export async function checkAdminCredentials(email: string, password: string): Promise<boolean> {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!hash) return false;

  // Support a comma-separated list of admin emails
  const adminEmails = (process.env.ADMIN_EMAILS ?? process.env.ADMIN_EMAIL ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  const emailMatches = adminEmails.includes(email.trim().toLowerCase());
  const passwordMatches = await bcrypt
    .compare(password, emailMatches ? hash : DUMMY_HASH)
    .catch(() => false);
  return emailMatches && passwordMatches;
}

export async function getAdminSession() {
  return verifySession((await cookies()).get(SESSION_COOKIE)?.value);
}

/** For route handlers: returns an error response, or null when the caller is an authorised admin. */
export async function requireAdmin(req: Request): Promise<NextResponse | null> {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Not authorised" }, { status: 401 });

  // CSRF defence in depth (cookie is also SameSite=Lax): state-changing calls must come from our own origin.
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    const origin = req.headers.get("origin");
    const host = req.headers.get("host");
    if (origin && host && new URL(origin).host !== host) {
      return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
    }
  }
  return null;
}
