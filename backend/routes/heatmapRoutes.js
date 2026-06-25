const router = require('express').Router();
const Event = require('../models/Event');
const { getMemStore } = require('../services/eventService');
const { isMemoryMode } = require('../config/db');

// GET /api/heatmap?url=...  – click coords for a page
router.get('/', async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) return res.status(400).json({ error: 'url query param required' });
    let clicks;
    if (isMemoryMode()) {
      const memStore = getMemStore();
      clicks = memStore.filter(e => e.event_type === 'click' && e.page_url === url);
    } else {
      clicks = await Event.find({ event_type: 'click', page_url: url }, 'x y timestamp session_id').lean();
    }
    res.json(clicks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
