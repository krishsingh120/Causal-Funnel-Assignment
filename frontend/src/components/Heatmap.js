import React, { useEffect, useState, useRef, useCallback } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:4000';

export default function Heatmap() {
  const [pages, setPages]     = useState([]);
  const [url, setUrl]         = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [clicks, setClicks]   = useState([]);
  const [loading, setLoading] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ w: 1280, h: 800 });
  const wrapRef = useRef(null);

  // Width of the displayed container (for scaling)
  useEffect(() => {
    const obs = new ResizeObserver(entries => {
      for (const e of entries) {
        setCanvasSize(prev => ({ ...prev, displayW: e.contentRect.width }));
      }
    });
    if (wrapRef.current) obs.observe(wrapRef.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    axios.get(`${API}/api/pages`)
      .then(r => setPages(r.data))
      .catch(() => {});
  }, []);

  const load = useCallback(() => {
    const target = url || customUrl;
    if (!target) return;
    setLoading(true);
    axios.get(`${API}/api/heatmap`, { params: { url: target } })
      .then(r => { setClicks(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [url, customUrl]);

  const displayW = (canvasSize.displayW || 800);
  const scale    = displayW / canvasSize.w;

  return (
    <div className="panel">
      <div className="panel-header">
        <span style={{fontSize:'1.2rem'}}>🔥</span>
        <div>
          <div className="panel-title">Click Heatmap</div>
          <div className="panel-sub">Visualise where users click on a page</div>
        </div>
      </div>

      <div className="heatmap-controls">
        <select value={url} onChange={e => setUrl(e.target.value)}>
          <option value="">— Select a tracked page —</option>
          {pages.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <span style={{color:'#475569', fontSize:'.8rem'}}>or</span>
        <input
          placeholder="Paste a page URL…"
          value={customUrl}
          onChange={e => setCustomUrl(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && load()}
        />
        <button onClick={load}>Load</button>
      </div>

      <div className="heatmap-canvas-wrap" ref={wrapRef}
           style={{ height: Math.round(canvasSize.h * scale) || 350 }}>
        {loading && <div className="heatmap-empty"><div>Loading…</div></div>}

        {!loading && clicks.length === 0 && (
          <div className="heatmap-empty">
            <span style={{fontSize:'2rem'}}>🖱</span>
            <div>{url || customUrl ? 'No click data for this URL yet.' : 'Select a page above to view its heatmap.'}</div>
          </div>
        )}

        {!loading && clicks.map((c, i) => {
          // Prefer relative coords if available, otherwise scale absolute
          const left = c.rx != null
            ? `${(c.rx * 100).toFixed(2)}%`
            : `${Math.round(c.x * scale)}px`;
          const top = c.ry != null
            ? `${(c.ry * 100).toFixed(2)}%`
            : `${Math.round(c.y * scale)}px`;

          return (
            <div
              key={i}
              className="heatmap-dot"
              style={{ left, top }}
              title={`Click at (${c.x}, ${c.y})`}
            />
          );
        })}
      </div>

      {clicks.length > 0 && (
        <div className="heatmap-count">
          {clicks.length} click{clicks.length !== 1 ? 's' : ''} recorded
          {' '} · Each dot = one click
        </div>
      )}
    </div>
  );
}
