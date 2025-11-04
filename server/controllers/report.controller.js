// /server/controllers/report.controller.js
// --- NOOCA TIJAABADA AH (oo lagu beddelay 6 dhacdo) ---

const Report = require('../models/report.model');
const User = require('../models/user.model');
const { sendEmail } = require('../services/email.service');
const { sendSms } = require('../services/sms.service');
const axios = require('axios');
const fs = require('fs');
const csv = require('csv-parser');

const HIGH_RISK_TYPES = ['ASSAULT', 'ROBBERY', 'ARSON', 'SHOOTING', 'FIGHTING'];

// --- SHAQADA DIGNIINTA DEGDEGGA AH (Instant Alert) ---
const sendAlertsToAdmins = async (report) => {
  try {
    // FADLAN KU BEDDEL KAN LAMBARKAAGA GAARKA AH EE AAD RABTO INUU SMS-KA HELO
    const phoneNumbers = ['+252611102111']; // <-- TUSAALE: Lambarkaaga halkan geli

    const subject = `HIGH-RISK CRIME ALERT: ${report.category}`;
    const body = `Alert: ${report.category} reported. Description: "${report.description}".`;
    const htmlBody = `<h1>High-Risk Crime Alert</h1><p><strong>Category:</strong> ${report.category}</p><p><strong>Description:</strong> ${report.description}</p>`;
    
    const usersToAlert = await User.find({ role: { $in: ['Admin', 'Officer'] } });
    if (usersToAlert.length > 0) {
      const emailRecipients = usersToAlert.map(user => user.email).join(', ');
      if (emailRecipients) sendEmail(emailRecipients, subject, htmlBody);
    }
    
    if (phoneNumbers.length > 0) {
      for (const number of phoneNumbers) {
        console.log(`(Tijaabo) Wuxuu SMS u dirayaa lambarka: ${number}`);
        sendSms(number, body);
      }
    }
  } catch (err) {
    console.error('Error in sendAlertsToAdmins:', err);
  }
};

// --- SHAQADA DIGNIINTA CUSUB (Recurring Risk) ---
const sendRecurringRiskAlert = async (report, incidentCount) => {
  try {
    // FADLAN KU BEDDEL KAN LAMBARKAAGA GAARKA AH EE AAD RABTO INUU SMS-KA HELO
    const phoneNumbers = ['+252611102111']; // <-- TUSAALE: Lambarkaaga halkan geli
    
    const subject = `RECURRING RISK DETECTED: ${report.category} Hotspot`;
    const body = `RECURRING RISK: A new incident (${report.category}) has been reported. This area now has ${incidentCount} total incidents. Please deploy security teams.`;
    const htmlBody = `<h1>Recurring Risk Alert (Hotspot)</h1><p>... (html body) ...</p>`;
    
    const usersToAlert = await User.find({ role: { $in: ['Admin', 'Officer'] } });
    if (usersToAlert.length > 0) {
      const emailRecipients = usersToAlert.map(user => user.email).join(', ');
      if (emailRecipients) sendEmail(emailRecipients, subject, htmlBody);
    }
    
    if (phoneNumbers.length > 0) {
      for (const number of phoneNumbers) {
        console.log(`(Tijaabo) Wuxuu SMS u dirayaa lambarka: ${number}`);
        sendSms(number, body);
      }
    }
  } catch (err) {
    console.error('Error in sendRecurringRiskAlert:', err);
  }
};


// --- ⭐️ SHAQADA HUBINTA CUSUB (Geo-Query) - WAA TAN MEESHA AAD CODSTAY ⭐️ ---
const checkAndTriggerRecurringAlert = async (report) => {
  
  const SEARCH_RADIUS_METERS = 10000; // 10km

  // --- WAA KAN ISBEDDELKA AAD CODsatay ---
  // Tirada laga bilaabo digniinta waa hadda 6
  const INCIDENT_THRESHOLD = 6; // <-- Waxay ahayd 5, hadda waa 6
  // --- ISBEDDELKU WAA HALKAN ---

  try {
    const coordinates = report.location.coordinates;
    
    const count = await Report.countDocuments({
      location: {
        $nearSphere: {
          $geometry: { type: 'Point', coordinates: coordinates },
          $maxDistance: SEARCH_RADIUS_METERS, // 10km
        },
      },
    });

    console.log(`(Tijaabo) Waxaa la helay ${count} dhacdo oo 10km u jira.`);

    // Hubinta hadda waa 6
    if (count >= INCIDENT_THRESHOLD) {
      console.log(`(Tijaabo) GO'AAN: Tiradu waa 6 ama ka badan. Dir digniinta 'Recurring Risk'.`);
      await sendRecurringRiskAlert(report, count);
    } else {
      console.log(`(Tijaabo) GO'AAN: Tiradu waa ka yar tahay 6. Digniin la'aan.`);
    }

  } catch (err) {
    console.error('Error checking recurring risk:', err.message);
  }
};

// --- Helper: AI Analysis (Sidii hore) ---
async function analyzeCrimeText(text) {
  // ... (Koodhkii hore ee AI-ga, isma beddelin) ...
  const HUGGING_FACE_URL = 'https://api-inference.huggingface.co/models/Luna-Skywalker/BERT-crime-analysis';
  const HUGGING_FACE_TOKEN = process.env.HUGGING_FACE_TOKEN;
  try {
    const response = await axios.post(
      HUGGING_FACE_URL, { inputs: text }, { headers: { 'Authorization': `Bearer ${HUGGING_FACE_TOKEN}` } }
    );
    return response.data;
  } catch (error) {
    console.error('Hugging Face API Error:', error.response ? error.response.data : error.message);
    if (error.response && error.response.status === 503) return [[{ label: "PENDING_ANALYSIS", score: 0.0 }]];
    return [[{ label: "ANALYSIS_FAILED", score: 0.0 }]];
  }
}

// --- Controller 1: Create Report (Sidii hore) ---
exports.createReport = async (req, res) => {
  // ... (Koodhka intiisa kale waa sidii hore) ...
  try {
    const { description, latitude, longitude } = req.body;
    const analysis = await analyzeCrimeText(description);
    const topGuess = analysis[0]?.[0]?.label || 'Unknown';
    const newReport = new Report({
      description, source: 'User', ai_analysis: analysis[0], category: topGuess,
      latitude: latitude, longitude: longitude,
      location: { type: 'Point', coordinates: [longitude, latitude] }
    });
    await newReport.save();
    res.status(201).json(newReport);
    if (HIGH_RISK_TYPES.includes(topGuess)) {
      const io = req.app.get('socketio');
      io.emit('new_alert', newReport);
      sendAlertsToAdmins(newReport);
    }
    checkAndTriggerRecurringAlert(newReport);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// --- Controller 2: Get All Reports (Sidii hore) ---
exports.getAllReports = async (req, res) => {
  // ... (Koodhka intiisa kale waa sidii hore) ...
  try {
    const reports = await Report.find().sort({ date: -1 });
    res.json(reports);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// --- Controller 3: Upload CSV (Sidii hore) ---
exports.uploadCsv = (req, res) => {
  // ... (Koodhka intiisa kale waa sidii hore) ...
  if (!req.file) return res.status(400).send('No file uploaded.');
  const allReports = [];
  const riskReports = []; 
  const filePath = req.file.path;
  fs.createReadStream(filePath)
    .pipe(csv())
    .on('data', (data) => {
      if (data.Description && data.Latitude && data.Longitude && data.Category) {
        const report = { 
          description: data.Description, category: data.Category, source: 'CSV_Upload',
          date: data.Date ? new Date(Date.parse(data.Date)) : new Date(),
          latitude: parseFloat(data.Latitude), longitude: parseFloat(data.Longitude),
          location: { type: 'Point', coordinates: [parseFloat(data.Longitude), parseFloat(data.Latitude)] }
        };
        allReports.push(report); 
        if (HIGH_RISK_TYPES.includes(report.category)) {
          riskReports.push(report); 
        }
      }
    })
    .on('end', async () => {
      try {
        if (allReports.length === 0) {
          return res.status(400).json({ msg: 'Check CSV headers: Description, Latitude, Longitude, Category' });
        }
        await Report.insertMany(allReports);
        res.status(201).json({ 
          msg: `Successfully uploaded ${allReports.length} records. Found ${riskReports.length} high-risk incidents.`,
        });
        const io = req.app.get('socketio');
        for (const report of riskReports) {
           io.emit('new_alert', report);
           sendAlertsToAdmins(report);
           await checkAndTriggerRecurringAlert(report);
        }
      } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error during database insertion');
      } finally {
        fs.unlinkSync(filePath);
      }
    });
};