import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { handleLinkedInWebhookPayload } from "@/lib/social/linkedin-page-notifications";

function computeHexHmac(value: string, secret: string) {
  return crypto.createHmac("sha256", secret).update(value).digest("hex");
}

function verifyWebhookSignature(body: string, signature: string | null, secret: string) {
  if (!signature?.startsWith("hmacsha256=")) {
    return false;
  }

  const expected = `hmacsha256=${computeHexHmac(body, secret)}`;
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (signatureBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(signatureBuffer, expectedBuffer);
}

export async function GET(request: NextRequest) {
  const challengeCode = request.nextUrl.searchParams.get("challengeCode");
  const secret = process.env.LINKEDIN_CLIENT_SECRET;

  if (!challengeCode || !secret) {
    return NextResponse.json({ error: "Invalid LinkedIn webhook validation request." }, { status: 400 });
  }

  return NextResponse.json({
    challengeCode,
    challengeResponse: computeHexHmac(challengeCode, secret),
  });
}

export async function POST(request: NextRequest) {
  const secret = process.env.LINKEDIN_CLIENT_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Missing LinkedIn client secret." }, { status: 500 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-li-signature");

  if (!verifyWebhookSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Invalid LinkedIn webhook signature." }, { status: 401 });
  }

  try {
    const payload = rawBody ? JSON.parse(rawBody) : {};
    const result = await handleLinkedInWebhookPayload(payload);
    return NextResponse.json({ success: true, ...result });
  } catch (error: any) {
    console.error("LinkedIn webhook processing error:", error);
    return NextResponse.json({ error: error.message || "LinkedIn webhook processing failed." }, { status: 500 });
  }
}
