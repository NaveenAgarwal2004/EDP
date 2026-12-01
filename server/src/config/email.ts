import nodemailer from 'nodemailer';
import { env } from './env';

export const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: env.EMAIL_FROM_ADDRESS,
    pass: env.EMAIL_APP_PASSWORD,
  },
});

export const emailDefaults = {
  from: `"${env.EMAIL_FROM_NAME}" <${env.EMAIL_FROM_ADDRESS}>`,
};

// Verify transporter connection on startup (non-blocking)
transporter.verify()
  .then(() => console.info('✅ Email transporter ready'))
  .catch((err) => console.error('⚠ Email transporter verification failed:', err.message));
