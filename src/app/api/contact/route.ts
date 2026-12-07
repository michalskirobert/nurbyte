import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";
import { confirmationMail, ownerMail } from "@/lib/mail/templates";
import { verifyContactChallenge } from "@/server/captcha/contact-challenge";

export const runtime = "nodejs";
const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  message: z.string().trim().min(10).max(250),
  category: z.enum(["project", "collaboration", "hello"]),
  captchaToken: z.string().min(1).max(2000),
  captchaAnswer: z.string().min(1).max(20),
});

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request." },
      { status: 400 },
    );
  }
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Please check your name, email, topic and message (10–250 characters).",
      },
      { status: 400 },
    );
  }
  const { name, email, message, category, captchaToken, captchaAnswer } = parsed.data;
  if (!verifyContactChallenge(captchaToken, captchaAnswer)) {
    return NextResponse.json({ ok: false, error: "Incorrect or expired answer. Try the new question." }, { status: 400 });
  }
  try {
    const host = process.env.SMTP_HOST,
      user = process.env.SMTP_USER,
      pass = process.env.SMTP_PASS;
    const port = Number(process.env.SMTP_PORT ?? 465);
    if (
      !host ||
      !user ||
      !pass ||
      !process.env.MAIL_TO_EMAIL ||
      !process.env.MAIL_FROM_EMAIL
    )
      return NextResponse.json(
        { ok: false, error: "Mail service is not configured." },
        { status: 503 },
      );

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: process.env.SMTP_SECURE !== "false",
      auth: { user, pass },
    });
    const payload = {
      name,
      email,
      message,
      category,
    };
    const from = `"${process.env.MAIL_FROM_NAME ?? "NurByte Software Lab"}" <${process.env.MAIL_FROM_EMAIL}>`;

    await transporter.sendMail({
      from,
      to: process.env.MAIL_TO_EMAIL,
      replyTo: email,
      ...ownerMail(payload),
    });
    let confirmationSent = false;
    try {
      await transporter.sendMail({
        from,
        to: email,
        replyTo: process.env.MAIL_TO_EMAIL,
        ...confirmationMail(payload),
      });
      confirmationSent = true;
    } catch {
      console.warn("Contact message delivered; confirmation delivery failed.");
    }
    return NextResponse.json({ ok: true, confirmationSent });
  } catch (error) {
    console.error("Contact mail delivery failed.", {
      type: error instanceof Error ? error.name : "UnknownError",
    });
    return NextResponse.json(
      { ok: false, error: "The message could not be sent. Please try again." },
      { status: 500 },
    );
  }
}
