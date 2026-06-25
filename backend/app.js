const express = require('express');
const cors = require('cors');

const eventRoutes   = require('./routes/eventRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const heatmapRoutes = require('./routes/heatmapRoutes');
const statsRoutes   = require('./routes/statsRoutes');
const healthRoutes  = require('./routes/healthRoutes');

const app = express();
app.use(cors());
app.use(express.json());

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/events',   eventRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/heatmap',  heatmapRoutes);
app.use('/api',          statsRoutes);
app.use('/health',       healthRoutes);

module.exports = app;
