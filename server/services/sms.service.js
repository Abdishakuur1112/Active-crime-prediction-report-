const twilio = require('twilio');

let client = null;

// Initialize Twilio client only if credentials are available
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  try {
    client = new twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  } catch (err) {
    console.warn('Twilio initialization failed:', err.message);
  }
}

const sendSms = async (to, body) => {
  if (!client) {
    console.log('SMS service not configured. Skipping SMS to:', to);
    return;
  }
  
  try {
    await client.messages.create({
      body: body,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to,
    });
    console.log('Alert SMS sent to:', to);
  } catch (err) {
    console.error('Error sending SMS:', err);
  }
};

module.exports = { sendSms };