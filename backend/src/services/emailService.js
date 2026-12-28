import nodemailer from 'nodemailer';
import logger from '../config/logger.js';

let transporter;

const initTransporter = () => {
  const smtpHost = process.env.SMTP_HOST?.trim();

  if (smtpHost) {
    const port = parseInt(process.env.SMTP_PORT?.trim() || '587', 10);
    transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number.isFinite(port) ? port : 587,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER?.trim(),
        pass: process.env.SMTP_PASS?.trim(),
      },
    });
  }
};

export const sendEmail = async (to, subject, html) => {
  try {
    const resendKey = process.env.RESEND_API_KEY?.trim();
    const from = process.env.SENDER_EMAIL?.trim() || 'noreply@cre8ta.co.za';

    if (resendKey) {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: Array.isArray(to) ? to : [to],
          subject,
          html,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        logger.error(data, 'Resend API failed to send email');
        return {
          success: false,
          error: data.message || `Resend API error (${response.status})`,
        };
      }

      logger.info(`Email sent to ${to}`);
      return { success: true, messageId: data.id };
    }

    if (!transporter) {
      initTransporter();
    }

    if (!transporter) {
      logger.warn('Email service not configured');
      return { success: false, message: 'Email service not configured' };
    }

    const result = await transporter.sendMail({
      from,
      to,
      subject,
      html,
    });

    logger.info(`Email sent to ${to}`);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    logger.error(error, 'Failed to send email');
    return { success: false, error: error.message };
  }
};

export const sendVerificationEmail = async (email, token) => {
  const baseUrl = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '');
  const verificationUrl = `${baseUrl}/?verifyToken=${encodeURIComponent(token)}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0C0D10;">
      <h2>Welcome to Cre8ta.</h2>
      <p>Please verify your email address to activate your account.</p>
      <a href="${verificationUrl}" style="background-color: #EA580C; color: #FFFFFF; padding: 12px 22px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600;">
        Verify Email
      </a>
      <p style="margin-top: 20px; color: #525866;">
        Or copy and paste this link in your browser:<br>
        <small>${verificationUrl}</small>
      </p>
      <p style="color: #999999; font-size: 12px; margin-top: 30px;">
        If you did not create a Cre8ta account, you can safely ignore this email.
      </p>
    </div>
  `;

  return sendEmail(email, 'Verify your Cre8ta email', html);
};

export const sendPasswordResetEmail = async (email, token) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Password Reset Request</h2>
      <p>We received a request to reset your password. Click the link below to set a new password.</p>
      <a href="${resetUrl}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
        Reset Password
      </a>
      <p style="margin-top: 20px; color: #666;">
        Or copy and paste this link in your browser:<br>
        <small>${resetUrl}</small>
      </p>
      <p style="color: #999; font-size: 12px; margin-top: 30px;">
        This link will expire in 1 hour. If you didn't request this, you can ignore this email.
      </p>
    </div>
  `;

  return sendEmail(email, 'Reset your Cre8ta password', html);
};

export const sendApplicationNotificationEmail = async (email, campaignTitle, creatorName) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>New Application Received</h2>
      <p><strong>${creatorName}</strong> has applied to your campaign: <strong>${campaignTitle}</strong></p>
      <p>Review their application and respond to them on the platform.</p>
      <a href="${process.env.FRONTEND_URL}/dashboard/applications" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
        View Applications
      </a>
    </div>
  `;

  return sendEmail(email, 'New Application', html);
};

export const sendPaymentReceivedEmail = async (email, amount, campaignTitle) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Payment Received</h2>
      <p>You have received a payment of <strong>R${amount.toFixed(2)}</strong> for <strong>${campaignTitle}</strong></p>
      <p>The funds have been added to your account.</p>
      <a href="${process.env.FRONTEND_URL}/dashboard/earnings" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
        View Earnings
      </a>
    </div>
  `;

  return sendEmail(email, 'Payment Received', html);
};