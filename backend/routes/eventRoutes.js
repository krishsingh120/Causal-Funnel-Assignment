const router = require('express').Router();
const { saveEvent } = require('../services/eventService');

// POST /api/events  – receive tracking events
router.post('/', async (req, res) => {
  try {
    const { session_id, event_type, page_url, timestamp, x, y, user_agent, extra } = req.body;
    if (!session_id || !event_type || !page_url) {
      return res.status(400).json({ error: 'session_id, event_type, page_url are required' });
    }
    await saveEvent({ session_id, event_type, page_url, timestamp: timestamp || new Date(), x, y, user_agent, extra });
    res.status(201).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/events/batch – bulk ingest
router.post('/batch', async (req, res) => {
  try {
    const events = req.body;
    if (!Array.isArray(events)) return res.status(400).json({ error: 'Expected array' });
    for (const e of events) await saveEvent(e);
    res.status(201).json({ success: true, count: events.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
