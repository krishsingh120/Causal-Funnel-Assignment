const router = require('express').Router();
const Event = require('../models/Event');
const { getMemStore } = require('../services/eventService');
const { isMemoryMode } = require('../config/db');

// GET /api/pages – distinct page URLs
router.get('/pages', async (req, res) => {
  try {
    let pages;
    if (isMemoryMode()) {
      const memStore = getMemStore();
      pages = [...new Set(memStore.map(e => e.page_url))];
    } else {
      pages = await Event.distinct('page_url');
    }
    res.json(pages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/stats – quick overview numbers
router.get('/stats', async (req, res) => {
  try {
    let total_events, total_sessions, total_pages;
    if (isMemoryMode()) {
      const memStore = getMemStore();
      total_events   = memStore.length;
      total_sessions = new Set(memStore.map(e => e.session_id)).size;
      total_pages    = new Set(memStore.map(e => e.page_url)).size;
    } else {
      [total_events, total_sessions, total_pages] = await Promise.all([
        Event.countDocuments(),
        Event.distinct('session_id').then(r => r.length),
        Event.distinct('page_url').then(r => r.length),
      ]);
    }
    res.json({ total_events, total_sessions, total_pages });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
