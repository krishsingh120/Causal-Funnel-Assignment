import React, { useState } from 'react';
import Sessions from './components/Sessions';
import SessionDetail from './components/SessionDetail';
import Heatmap from './components/Heatmap';
import Stats from './components/Stats';
import './App.css';

export default function App() {
  const [view, setView]             = useState('sessions');
  const [selectedSession, setSelectedSession] = useState(null);

  function openSession(session) {
    setSelectedSession(session);
    setView('detail');
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <span className="logo-icon">📊</span>
          <span>CausalFunnel</span>
        </div>
        <nav>
          <button className={view === 'sessions' || view === 'detail' ? 'active' : ''} onClick={() => setView('sessions')}>
            <span>👥</span> Sessions
          </button>
          <button className={view === 'heatmap' ? 'active' : ''} onClick={() => setView('heatmap')}>
            <span>🔥</span> Heatmap
          </button>
        </nav>
      </aside>

      <main className="main">
        <Stats />

        {view === 'sessions' && (
          <Sessions onSelectSession={openSession} />
        )}
        {view === 'detail' && selectedSession && (
          <SessionDetail session={selectedSession} onBack={() => setView('sessions')} />
        )}
        {view === 'heatmap' && (
          <Heatmap />
        )}
      </main>
    </div>
  );
}
