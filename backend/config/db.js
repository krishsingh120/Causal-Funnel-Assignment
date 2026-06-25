const mongoose = require('mongoose');

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/user_analytics';

let useMemory = false;

mongoose.connection.on('error', () => { useMemory = true; });

function isMemoryMode() {
  return useMemory || mongoose.connection.readyState !== 1;
}

async function connectDB() {
  return mongoose.connect(MONGO_URI)
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.log('MongoDB error:', err.message, '- Running with in-memory fallback'));
}

module.exports = { connectDB, isMemoryMode };
