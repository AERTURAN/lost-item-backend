import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class MailService {
  constructor(private config: ConfigService) {}

  async sendVerifyEmail(verificationToken: string, email: string) {
    const apiKey = this.config.get<string>('RESEND_API_KEY');
    const resend = new Resend(apiKey);
    const baseUrl = this.config.get('BASE_URL') || 'http://localhost:4000';
    const verificationUrl = `${baseUrl}/auth/verify-email?token=${verificationToken}`;

    const html = `
    <!doctype html>
    <html>
    <body style="font-family: Arial; background:#f4f6f8; padding:20px;">
      <div style="max-width:600px;margin:auto;background:#fff;padding:20px;border-radius:8px;">
        <h2 style="color:#111;">Email Verification</h2>
        <p>Hello, click the button below to verify your Qrate account:</p>
        <a href="${verificationUrl}"
           style="display:inline-block;padding:12px 20px;background:#2563eb;color:#fff;text-decoration:none;border-radius:6px;">
           Verify Email
        </a>
        <p style="margin-top:20px;font-size:12px;color:#777;">
          If the button doesn't work, use this link:
        </p>
        <p style="font-size:12px;word-break:break-all;">
          ${verificationUrl}
        </p>
      </div>
    </body>
    </html>
    `;
    const senderEmail = this.config.get<string>('SENDER_EMAIL') || 'noreply@yourdomain.com';
    const { data, error } = await resend.emails.send({
      from: senderEmail,
      to: [email],
      subject: 'Email verification',
      html: html,
    });

    if (error) {
      return console.error({ error });
    }

    return data;
  }

  async sendPasswordResetCode(email: string, code: string) {
    const apiKey = this.config.get<string>('RESEND_API_KEY');
    const resend = new Resend(apiKey);
    const html = `
  <!doctype html>
  <html>
  <body style="font-family: Arial; background:#f4f6f8; padding:20px;">
    <div style="max-width:600px;margin:auto;background:#fff;padding:20px;border-radius:8px;">
      <h2 style="color:#111;">Password Reset Code</h2>
      <p>Use the code below to reset your password:</p>
      <div style="text-align:center;margin:30px 0;">
        <div style="display:inline-block;padding:15px 25px;background:#f1f5f9;border-radius:8px;font-size:32px;letter-spacing:10px;font-weight:bold;color:#111;">
          ${code}
        </div>
      </div>
      <p style="color:#666;font-size:14px;">
        This code will expire in <strong>15 minutes</strong>.
      </p>
      <p style="color:#666;font-size:14px;margin-top:30px;padding-top:20px;border-top:1px solid #eee;">
        If you didn't request a password reset, please ignore this email.
      </p>
    </div>
  </body>
  </html>
  `;

    const senderEmail = this.config.get<string>('SENDER_EMAIL') || 'noreply@yourdomain.com';
    const { data, error } = await resend.emails.send({
      from: senderEmail,
      html: html,
    });

    if (error) {
      console.error('Password reset email error:', error);
      throw new Error('Failed to send reset code email');
    }

    return data;
  }
}
