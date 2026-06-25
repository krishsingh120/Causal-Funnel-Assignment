const router = require('express').Router();
const mongoose = require('mongoose');

// Health check
router.get('/', (_, res) => res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'mongo' : 'memory' }));

module.exports = router;
