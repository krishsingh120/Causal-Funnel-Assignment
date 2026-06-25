const mongoose = require('mongoose');

// ─── Schema ───────────────────────────────────────────────────────────────────
const eventSchema = new mongoose.Schema({
  session_id: { type: String, required: true, index: true },
  event_type: { type: String, required: true },   // 'page_view' | 'click'
  page_url:   { type: String, required: true },
  timestamp:  { type: Date,   default: Date.now },
  x:          { type: Number },   // click coords
  y:          { type: Number },
  user_agent: { type: String },
  extra:      { type: Object },
}, { timestamps: true });

const Event = mongoose.model('Event', eventSchema);

module.exports = Event;
