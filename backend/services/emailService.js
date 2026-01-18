import nodemailer from 'nodemailer';

// Create reusable transporter
let transporter = null;

function getTransporter() {
  if (!transporter) {
    const {
      EMAIL_HOST = 'smtp.gmail.com',
      EMAIL_PORT = 587,
      EMAIL_USER,
      EMAIL_PASSWORD,
      EMAIL_FROM,
    } = process.env;

    if (!EMAIL_USER || !EMAIL_PASSWORD) {
      console.warn('⚠️ EMAIL_USER or EMAIL_PASSWORD not set. Email service disabled.');
      return null;
    }

    transporter = nodemailer.createTransport({
      host: EMAIL_HOST,
      port: EMAIL_PORT,
      secure: false, // true for 465, false for other ports
      auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASSWORD,
      },
    });

    console.log('✅ Email service initialized with Gmail SMTP');
  }
  return transporter;
}

export async function sendEmail(to, subject, text, html = null) {
  const transport = getTransporter();
  
  if (!transport) {
    console.log(`[email-disabled] to=${to} subject="${subject}"`);
    return false;
  }

  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject,
      text,
      html: html || text.replace(/\n/g, '<br>'),
    };

    const info = await transport.sendMail(mailOptions);
    console.log(`✅ Email sent to ${to}: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error(`❌ Failed to send email to ${to}:`, error.message);
    return false;
  }
}

export default { sendEmail };

