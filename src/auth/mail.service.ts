import { Injectable, Logger } from "@nestjs/common";
import { mkdir, writeFile } from "fs/promises";
import { join } from "path";
import * as nodemailer from "nodemailer";

type Letter = {
  to: string;
  name: string;
  resetUrl: string;
};

@Injectable()
export class MailService {
  private readonly log = new Logger(MailService.name);
  private readonly transporter: nodemailer.Transporter | null;

  constructor() {
    const host = String(process.env.MAIL_HOST || "").trim();
    this.transporter = host
      ? nodemailer.createTransport({
          host,
          port: Number(process.env.MAIL_PORT || 587),
          secure: process.env.MAIL_SECURE === "true",
          auth: process.env.MAIL_USER
            ? { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS || "" }
            : undefined
        })
      : null;
  }

  shopOrigin() {
    return (process.env.FRONTEND_ORIGIN || "http://localhost:3000").split(",")[0].trim().replace(/\/$/, "");
  }

  resetUrl(token: string) {
    return `${this.shopOrigin()}/reset-password?token=${encodeURIComponent(token)}`;
  }

  async sendResetLetter(letter: Letter) {
    const subject = "A new key for the house";
    const text = [
      `Hello ${letter.name},`,
      "",
      "Someone asked the house for a new key. If that was you, this letter lasts one hour.",
      letter.resetUrl,
      "",
      "If it was not you, leave the door as it is. This letter will go stale on its own.",
      "",
      "Stay weird. Stay Aatrangi."
    ].join("\n");
    const html = resetLetterHtml(letter);

    if (this.shouldLog()) {
      await this.writeOutbox({ to: letter.to, subject, html, text, resetUrl: letter.resetUrl });
    }

    if (!this.transporter) {
      this.log.warn(`SMTP unset. Reset letter for ${letter.to} is in the outbox: ${letter.resetUrl}`);
      return;
    }

    await this.transporter.sendMail({
      from: process.env.MAIL_FROM || "Aatrangi <hello@aatrangi.test>",
      to: letter.to,
      subject,
      text,
      html
    });
  }

  private shouldLog() {
    return process.env.MAIL_LOG === "true" || !this.transporter;
  }

  private async writeOutbox(letter: { to: string; subject: string; html: string; text: string; resetUrl: string }) {
    const dir = join(process.cwd(), "data", "mail-outbox");
    await mkdir(dir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const safe = letter.to.replace(/[^a-z0-9@._-]/gi, "_");
    await writeFile(
      join(dir, `${stamp}-${safe}.json`),
      JSON.stringify({ ...letter, writtenAt: new Date().toISOString() }, null, 2),
      "utf8"
    );
  }
}

function resetLetterHtml({ name, resetUrl }: Letter) {
  return `<!doctype html>
<html>
<body style="margin:0;background:#fff9f0;color:#211d1f;font-family:Georgia,'Times New Roman',serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff9f0;padding:28px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="520" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fff9f0;border:2px solid #5b214e;padding:28px 24px;">
          <tr>
            <td>
              <p style="margin:0;letter-spacing:.16em;text-transform:uppercase;font-size:11px;color:#5b214e;">Aatrangi · house letter</p>
              <h1 style="margin:14px 0 0;font-size:32px;line-height:1.1;color:#5b214e;">Lost the key?</h1>
              <p style="margin:18px 0 0;font-size:16px;line-height:1.55;">Hello ${escapeHtml(name)},</p>
              <p style="margin:12px 0 0;font-size:16px;line-height:1.55;">Someone asked the house for a new key. If that was you, this letter lasts <strong>one hour</strong>.</p>
              <p style="margin:24px 0;">
                <a href="${escapeHtml(resetUrl)}" style="display:inline-block;background:#5b214e;color:#fff9f0;padding:12px 20px;text-decoration:none;border:2px solid #5b214e;box-shadow:3px 3px 0 #f6c445;">Cut a new key</a>
              </p>
              <p style="margin:0;font-size:14px;line-height:1.55;color:#211d1f;">If the button sulks, paste this into the browser:</p>
              <p style="margin:8px 0 0;word-break:break-all;font-size:13px;color:#5b214e;">${escapeHtml(resetUrl)}</p>
              <p style="margin:20px 0 0;font-size:15px;line-height:1.55;">If it was not you, leave the door as it is. This letter will go stale on its own.</p>
              <p style="margin:22px 0 0;font-size:16px;color:#5b214e;">Stay weird. Stay Aatrangi.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
