const axios = require('axios');

const BASE = process.env.SPOTILIE_API_URL || 'http://localhost:3000';

async function getNowPlaying() {
  const { data } = await axios.get(`${BASE}/api/now-playing`);
  return data;
}

async function getRecentlyPlayed(limit = 5) {
  const { data } = await axios.get(`${BASE}/api/recently-played?limit=${limit}`);
  return data;
}

async function getStats(period = 'weekly') {
  const { data } = await axios.get(`${BASE}/api/stats?period=${period}`);
  return data;
}

module.exports = { getNowPlaying, getRecentlyPlayed, getStats };
