import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { resetDemoData } from "@/lib/demo-data";
import { prisma } from "@/lib/prisma";

// Called once a day by the Vercel Cron Job in vercel.json. Resets the shared
// demo account, so visitors always see fresh sample data and never what the
// previous visitor typed in.
export const dynamic = "force-dynamic";

// Vercel sends "Authorization: Bearer <CRON_SECRET>" with every cron request
// when the CRON_SECRET environment variable is set.
function isAuthorized(req: Request) {
  const secret = process.env.CRON_SECRET;
  // No secret configured: refuse everyone, rather than letting anyone in.
  if (!secret) return false;

  const header = req.headers.get("authorization") ?? "";
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(header);
  // Constant-time comparison, so response timing doesn't leak the secret.
  return (
    received.length === expected.length && timingSafeEqual(received, expected)
  );
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await resetDemoData(prisma);
    console.log("Demo data reset:", result);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("❌ Error resetting demo data:", error);
    return NextResponse.json(
      { error: "Failed to reset demo data" },
      { status: 500 }
    );
  }
}
