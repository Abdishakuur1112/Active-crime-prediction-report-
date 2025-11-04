// /server/models/report.model.js
const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  description: { type: String, required: true },
  category: { type: String, required: true },
  source: {
    type: String,
    enum: ['User', 'CSV_Upload'],
    default: 'User'
  },
  ai_analysis: { type: Array },
  date: { type: Date, default: Date.now },

  // --- Waan daynay kuwii hore (sidaad codsatay) ---
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },

  // --- WAXAAN KU DARRAY KAN CUSUB (ee baadhiska degdegga ah) ---
  // Kani wuxuu u shaqeeyaa si qarsoodi ah (background)
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
      required: true
    },
    coordinates: {
      type: [Number], // [Longitude, Latitude]
      required: true
    }
  },
});

// --- INDEX CUSUB (Muhiim u ah xawaaraha) ---
ReportSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Report', ReportSchema);