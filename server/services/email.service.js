const nodemailer = require('nodemailer');

let transporter = null;

// Initialize email transporter only if credentials are available
if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
  try {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT || 587,
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  } catch (err) {
    console.warn('Email service initialization failed:', err.message);
  }
}

const sendEmail = async (to, subject, html) => {
  if (!transporter) {
    console.log('Email service not configured. Skipping email to:', to);
    return;
  }
  
  try {
    await transporter.sendMail({
      from: `"Crime Alert System" <${process.env.EMAIL_USER}>`,
      to: to,
      subject: subject,
      html: html,
    });
    console.log('Alert email sent to:', to);
  } catch (err) {
    console.error('Error sending email:', err);
  }
};

module.exports = { sendEmail };