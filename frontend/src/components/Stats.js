import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:4000';

export default function Stats() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    axios.get(`${API}/api/stats`)
      .then(r => setStats(r.data))
      .catch(() => setError(true));
  }, []);

  return (
    <div className="stats-bar">
      <div className="stat-card">
        <div className="stat-label">Total Events</div>
        <div className="stat-value">{error ? '—' : stats ? stats.total_events : '…'}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Sessions</div>
        <div className="stat-value">{error ? '—' : stats ? stats.total_sessions : '…'}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Pages Tracked</div>
        <div className="stat-value">{error ? '—' : stats ? stats.total_pages : '…'}</div>
      </div>
    </div>
  );
}
