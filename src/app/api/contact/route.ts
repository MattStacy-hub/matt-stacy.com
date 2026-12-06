import { NextResponse, type NextRequest } from "next/server";
import nodemailer from "nodemailer";
import { budgetLabel, FIELD_LIMITS, projectTypeLabel } from "@/data/contact";
import { CONTACT } from "@/data/site";
import { escapeHtml } from "@/lib/html";

/**
 * Sends a contact-form inquiry by email, over SMTP (the same setup as the AAV
 * site). Needs SMTP_HOST, SMTP_USER and SMTP_PASSWORD; SMTP_PORT defaults to
 * 587. Inquiries go to CONTACT_TO_EMAIL, or the site's contact address.
 */

const REQUIRED_SMTP_VARS = ["SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD"] as const;

/** Refuse an oversized body before it's read into memory. */
const MAX_BODY_BYTES = 64 * 1024;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Inquiry {
  name?: unknown;
  email?: unknown;
  projectType?: unknown;
  company?: unknown;
  startDate?: unknown;
  endDate?: unknown;
  location?: unknown;
  budget?: unknown;
  message?: unknown;
  /** Hidden from people. Only bots fill it in. */
  website?: unknown;
}

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** A real calendar date from a date picker (YYYY-MM-DD), or undefined. */
function isoDate(value: unknown): Date | undefined {
  const raw = text(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return undefined;
  const date = new Date(`${raw}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== raw ? undefined : date;
}

const formatDate = (date: Date) =>
  date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "20 June 2027", "20 June 2027 to 5 July 2027", "From …", "Until …", or "Not given". */
function dateRange(start: Date | undefined, end: Date | undefined): string {
  if (start && end) return `${formatDate(start)} to ${formatDate(end)}`;
  if (start) return `From ${formatDate(start)}`;
  if (end) return `Until ${formatDate(end)}`;
  return "Not given";
}

export async function POST(request: NextRequest) {
  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  let data: Inquiry;
  try {
    data = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // A bot that filled the hidden field gets a normal-looking success, and no email is sent.
  if (text(data.website)) return NextResponse.json({ ok: true });

  const name = text(data.name);
  const email = text(data.email);
  const message = text(data.message);
  const company = text(data.company);
  // The start date is required (checked below); an end date that isn't real,
  // or falls before the start, is dropped rather than refused.
  const startDate = isoDate(data.startDate);
  let endDate = isoDate(data.endDate);
  if (startDate && endDate && endDate < startDate) endDate = undefined;
  const location = text(data.location);
  // Resolved from our own lists, so nothing posted reaches the Subject header.
  const projectType = projectTypeLabel(text(data.projectType));
  const budget = budgetLabel(text(data.budget));

  if (!name || !email || !message || !startDate || !location || !budget) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  if (
    name.length > FIELD_LIMITS.name ||
    email.length > FIELD_LIMITS.email ||
    company.length > FIELD_LIMITS.company ||
    location.length > FIELD_LIMITS.location ||
    message.length > FIELD_LIMITS.message
  ) {
    return NextResponse.json({ error: "A field is too long" }, { status: 400 });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
  }

  const missing = REQUIRED_SMTP_VARS.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.error(`Contact form is not configured: missing ${missing.join(", ")}`);
    return NextResponse.json({ error: "Email service is not configured" }, { status: 500 });
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_PORT === "465",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
  });

  const rows: [string, string][] = [
    ["Name", name],
    ["Email", email],
    ["Project type", projectType ?? "Not given"],
    ["Company or website", company || "Not given"],
    ["Approximate dates", dateRange(startDate, endDate)],
    ["Shoot location", location],
    ["Budget", budget],
  ];

  const html = `<!doctype html>
<html><body style="font-family:Helvetica,Arial,sans-serif;color:#2a211c;line-height:1.6;max-width:600px;margin:0 auto;padding:24px">
  <h1 style="font-size:20px;margin:0 0 16px">New inquiry from matt-stacy.com</h1>
  <table style="border-collapse:collapse;margin-bottom:20px">
    ${rows
      .map(
        ([label, value]) =>
          `<tr><td style="padding:4px 16px 4px 0;color:#7a6a5d">${label}</td><td style="padding:4px 0"><strong>${escapeHtml(value)}</strong></td></tr>`,
      )
      .join("")}
  </table>
  <div style="white-space:pre-wrap;border-left:3px solid #c4391c;padding-left:14px">${escapeHtml(message)}</div>
  <p style="font-size:13px;color:#7a6a5d;margin-top:24px">Reply to this email to answer ${escapeHtml(name)} directly.</p>
</body></html>`;

  try {
    await transporter.sendMail({
      from: { name: "matt-stacy.com", address: process.env.SMTP_FROM || process.env.SMTP_USER! },
      to: process.env.CONTACT_TO_EMAIL || CONTACT.email,
      replyTo: { name, address: email },
      subject: `Website inquiry: ${projectType ?? "General"}`,
      text: `${rows.map(([label, value]) => `${label}: ${value}`).join("\n")}\n\n${message}`,
      html,
    });
  } catch (error) {
    console.error("Contact form email failed", error);
    return NextResponse.json({ error: "Could not send" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
