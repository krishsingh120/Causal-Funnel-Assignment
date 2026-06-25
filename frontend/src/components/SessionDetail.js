import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:4000';

function fmt(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString('en-US', { hour12: false }) + ' ' +
         d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function SessionDetail({ session, onBack }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/api/sessions/${session.session_id}/events`)
      .then(r => { setEvents(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [session.session_id]);

  return (
    <div className="panel">
      <div className="panel-header">
        <button className="back-btn" onClick={onBack}>← Back</button>
        <div>
          <div className="panel-title">User Journey</div>
          <div className="panel-sub" style={{fontFamily:'monospace'}}>{session.session_id}</div>
        </div>
        <div style={{marginLeft:'auto', textAlign:'right'}}>
          <span className="badge badge-page">{events.filter(e=>e.event_type==='page_view').length} views</span>
          &nbsp;
          <span className="badge badge-click">{events.filter(e=>e.event_type==='click').length} clicks</span>
        </div>
      </div>

      {loading && <div className="loading">Loading events…</div>}

      {!loading && (
        <div className="timeline">
          {events.length === 0 && (
            <div style={{color:'#475569', padding:'1rem'}}>No events found for this session.</div>
          )}
          {events.map((e, i) => (
            <div key={i} className="tl-item">
              <div className={`tl-dot ${e.event_type === 'page_view' ? 'page' : 'click'}`} />
              <div className="tl-content">
                <div className="tl-type">
                  <span className={`badge ${e.event_type==='page_view' ? 'badge-page' : 'badge-click'}`}>
                    {e.event_type}
                  </span>
                </div>
                <div className="tl-url">{e.page_url}</div>
                <div className="tl-meta">
                  {fmt(e.timestamp)}
                  {e.event_type === 'click' && e.x != null &&
                    ` · click at (${e.x}, ${e.y})`}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
