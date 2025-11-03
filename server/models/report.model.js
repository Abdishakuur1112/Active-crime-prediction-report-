const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  description: { type: String, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  
  category: { type: String, required: true },
  
  source: {
    type: String,
    enum: ['User', 'CSV_Upload'],
    default: 'User'
  },
  
  ai_analysis: { type: Array },
  
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Report', ReportSchema);