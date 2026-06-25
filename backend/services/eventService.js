const Event = require('../models/Event');
const { isMemoryMode } = require('../config/db');

// ─── In-memory fallback (used when Mongo is unavailable) ─────────────────────
const memStore = [];

async function saveEvent(data) {
  if (isMemoryMode()) {
    memStore.push({ ...data, _id: String(Date.now() + Math.random()), createdAt: new Date() });
    return;
  }
  await new Event(data).save();
}

async function findEvents(filter = {}, sort = { timestamp: 1 }) {
  if (isMemoryMode()) {
    return memStore
      .filter(e => Object.entries(filter).every(([k, v]) => e[k] === v))
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  }
  return Event.find(filter).sort(sort).lean();
}

function getMemStore() {
  return memStore;
}

module.exports = { saveEvent, findEvents, getMemStore };
