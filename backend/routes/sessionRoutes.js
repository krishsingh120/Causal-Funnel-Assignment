const router = require('express').Router();
const Event = require('../models/Event');
const { findEvents, getMemStore } = require('../services/eventService');
const { isMemoryMode } = require('../config/db');

// GET /api/sessions – list sessions with event counts
router.get('/', async (req, res) => {
  try {
    let sessions;
    if (isMemoryMode()) {
      const memStore = getMemStore();
      const grouped = {};
      for (const e of memStore) {
        if (!grouped[e.session_id]) {
          grouped[e.session_id] = { session_id: e.session_id, event_count: 0, last_seen: e.timestamp, first_seen: e.timestamp, pages: new Set() };
        }
        grouped[e.session_id].event_count++;
        grouped[e.session_id].pages.add(e.page_url);
        if (new Date(e.timestamp) > new Date(grouped[e.session_id].last_seen)) grouped[e.session_id].last_seen = e.timestamp;
        if (new Date(e.timestamp) < new Date(grouped[e.session_id].first_seen)) grouped[e.session_id].first_seen = e.timestamp;
      }
      sessions = Object.values(grouped).map(s => ({ ...s, pages: [...s.pages] }));
    } else {
      sessions = await Event.aggregate([
        { $group: {
          _id: '$session_id',
          event_count: { $sum: 1 },
          first_seen: { $min: '$timestamp' },
          last_seen:  { $max: '$timestamp' },
          pages: { $addToSet: '$page_url' },
        }},
        { $project: { session_id: '$_id', _id: 0, event_count: 1, first_seen: 1, last_seen: 1, pages: 1 } },
        { $sort: { last_seen: -1 } },
      ]);
    }
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sessions/:sessionId/events – all events for a session (ordered)
router.get('/:sessionId/events', async (req, res) => {
  try {
    const events = await findEvents({ session_id: req.params.sessionId });
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
