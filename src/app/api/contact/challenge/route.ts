import { NextResponse } from "next/server";
import { createContactChallenge } from "@/server/captcha/contact-challenge";

export const runtime = "nodejs";
export function GET() {
  try {
    return NextResponse.json(createContactChallenge(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Verification is unavailable." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
