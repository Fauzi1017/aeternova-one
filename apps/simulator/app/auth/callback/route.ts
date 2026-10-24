import { NextRequest, NextResponse } from "next/server";
import { serverAuth, rateLimit, safeNext } from "../../../lib/server";
export async function GET(request: NextRequest) {
  const app = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  if (!rateLimit("auth:" + ip, 20))
    return NextResponse.json(
      { error: "Too many attempts. Try again in a minute." },
      { status: 429 },
    );
  const code = request.nextUrl.searchParams.get("code");
  const client = await serverAuth();
  if (code && client) {
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (!error)
      return NextResponse.redirect(
        new URL(safeNext(request.nextUrl.searchParams.get("next")), app),
      );
  }
  return NextResponse.redirect(new URL("/simulator?auth_error=1", app));
}
