const Report = require('../models/report.model');
const User = require('../models/user.model');
const { sendEmail } = require('../services/email.service');
const { sendSms } = require('../services/sms.service');
const axios = require('axios');
const fs = require('fs');
const csv = require('csv-parser');

const HIGH_RISK_TYPES = ['ASSAULT', 'ROBBERY', 'ARSON', 'SHOOTING', 'FIGHTING'];

// --- Helper: AI Analysis ---
async function analyzeCrimeText(text) {
  const HUGGING_FACE_URL = 'https://api-inference.huggingface.co/models/Luna-Skywalker/BERT-crime-analysis';
  const HUGGING_FACE_TOKEN = process.env.HUGGING_FACE_TOKEN;
  try {
    const response = await axios.post(
      HUGGING_FACE_URL,
      { inputs: text },
      { headers: { 'Authorization': `Bearer ${HUGGING_FACE_TOKEN}` } }
    );
    return response.data;
  } catch (error) {
    console.error('Hugging Face API Error:', error.response ? error.response.data : error.message);
    if (error.response && error.response.status === 503) {
      return [[{ label: "PENDING_ANALYSIS", score: 0.0, error: "Model is loading" }]];
    }
    return [[{ label: "ANALYSIS_FAILED", score: 0.0, error: error.message }]];
  }
}

// --- Helper: Send Alerts ---
const sendAlertsToAdmins = async (report) => {
  try {
    const usersToAlert = await User.find({ role: { $in: ['Admin', 'Officer'] } });
    if (usersToAlert.length === 0) return;
    const emailRecipients = usersToAlert.map(user => user.email).join(', ');
    const phoneNumbers = usersToAlert.map(user => user.phoneNumber).filter(Boolean);
    const subject = `HIGH-RISK CRIME ALERT: ${report.category}`;
    const body = `Alert: ${report.category} reported. Description: "${report.description}". Location: [${report.latitude}, ${report.longitude}].`;
    const htmlBody = `
      <h1>High-Risk Crime Alert</h1>
      <p><strong>Category:</strong> ${report.category}</p>
      <p><strong>Description:</strong> ${report.description}</p>
      <p><strong>Location:</strong> <a href="httpsm://www.google.com/maps?q=${report.latitude},${report.longitude}">View Map</a></p>
    `;
    if (emailRecipients) sendEmail(emailRecipients, subject, htmlBody);
    if (phoneNumbers.length > 0) {
      for (const number of phoneNumbers) sendSms(number, body);
    }
  } catch (err) {
    console.error('Error in sendAlertsToAdmins:', err);
  }
};

// --- Controller 1: Create Report (from User) ---
exports.createReport = async (req, res) => {
  try {
    const { description, latitude, longitude } = req.body;
    const analysis = await analyzeCrimeText(description);
    const topGuess = analysis[0]?.[0]?.label || 'Unknown';
    
    const newReport = new Report({
      description,
      latitude,
      longitude,
      source: 'User',
      ai_analysis: analysis[0],
      category: topGuess,
    });
    await newReport.save();
    
    // Respond to user immediately
    res.status(201).json(newReport);
    
    // Handle alerts in background
    if (HIGH_RISK_TYPES.includes(topGuess)) {
      const io = req.app.get('socketio');
      io.emit('new_alert', newReport);
      sendAlertsToAdmins(newReport);
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// --- Controller 2: Get All Reports ---
exports.getAllReports = async (req, res) => {
  try {
    const reports = await Report.find().sort({ date: -1 });
    res.json(reports);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// --- Controller 3: Upload CSV (Admin) ---
exports.uploadCsv = (req, res) => {
  if (!req.file) {
    return res.status(400).send('No file uploaded.');
  }
  const results = [];
  const filePath = req.file.path;
  fs.createReadStream(filePath)
    .pipe(csv())
    .on('data', (data) => {
      if (data.Description && data.Latitude && data.Longitude && data.Category) {
        results.push({
          description: data.Description,
          latitude: parseFloat(data.Latitude),
          longitude: parseFloat(data.Longitude),
          category: data.Category,
          source: 'CSV_Upload',
          date: data.Date ? new Date(data.Date) : new Date()
        });
      }
    })
    .on('end', async () => {
      try {
        if (results.length === 0) {
          return res.status(400).json({ 
            msg: 'No valid data found. Check CSV headers. Required: Description, Latitude, Longitude, Category' 
          });
        }
        await Report.insertMany(results);
        res.status(201).json({ 
          msg: `Successfully uploaded and inserted ${results.length} records.` 
        });
      } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error during DB insertion');
      } finally {
        fs.unlinkSync(filePath);
      }
    });
};