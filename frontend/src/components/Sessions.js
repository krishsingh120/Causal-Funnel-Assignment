import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:4000';

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function Sessions({ onSelectSession }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  const load = () => {
    setLoading(true);
    axios.get(`${API}/api/sessions`)
      .then(r => { setSessions(r.data); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="panel">
      <div className="panel-header">
        <span style={{fontSize:'1.2rem'}}>👥</span>
        <div>
          <div className="panel-title">Sessions</div>
          <div className="panel-sub">{sessions.length} recorded — click a row to explore</div>
        </div>
        <button className="back-btn" onClick={load} style={{marginLeft:'auto'}}>↻ Refresh</button>
      </div>

      {loading && <div className="loading">Loading sessions…</div>}
      {error   && <div className="error">Could not reach API: {error}</div>}

      {!loading && !error && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Session ID</th>
                <th>Events</th>
                <th>Pages</th>
                <th>First Seen</th>
                <th>Last Seen</th>
              </tr>
            </thead>
            <tbody>
              {sessions.length === 0 ? (
                <tr><td colSpan={5} style={{textAlign:'center',padding:'2rem',color:'#475569'}}>
                  No sessions yet — open the demo page to generate data.
                </td></tr>
              ) : sessions.map(s => (
                <tr key={s.session_id} onClick={() => onSelectSession(s)}>
                  <td style={{fontFamily:'monospace', fontSize:'.8rem', color:'#a78bfa'}}>
                    {s.session_id.slice(0,20)}…
                  </td>
                  <td><strong style={{color:'#e2e8f0'}}>{s.event_count}</strong></td>
                  <td>{(s.pages || []).length}</td>
                  <td style={{color:'#64748b'}}>{timeAgo(s.first_seen)}</td>
                  <td style={{color:'#64748b'}}>{timeAgo(s.last_seen)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
