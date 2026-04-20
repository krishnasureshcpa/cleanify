import { useState } from 'react';
import './App.css';
import Sidebar from './components/Sidebar';
import Dashboard from './views/Dashboard';
import Cleanup from './views/Cleanup';
import Duplicates from './views/Duplicates';
import Projects from './views/Projects';
import Organize from './views/Organize';
import Analytics from './views/Analytics';
import Settings from './views/Settings';
import type { NavSection } from './types';

function StatusBar({ section }: { section: NavSection }) {
  return (
    <div className="status-bar">
      <div className="status-dot" />
      <span>Cleanify 1.0.0</span>
      <span style={{ color: 'var(--cl-border-light)' }}>·</span>
      <span>Privacy-first · 100% local</span>
      <span style={{ flex: 1 }} />
      <span style={{ textTransform: 'capitalize' }}>{section}</span>
    </div>
  );
}

export default function App() {
  const [section, setSection] = useState<NavSection>('dashboard');

  function renderView() {
    switch (section) {
      case 'dashboard':  return <Dashboard onNavigate={(s) => setSection(s as NavSection)} />;
      case 'duplicates': return <Duplicates />;
      case 'projects':   return <Projects />;
      case 'organize':   return <Organize />;
      case 'cleanup':    return <Cleanup />;
      case 'analytics':  return <Analytics />;
      case 'settings':   return <Settings />;
    }
  }

  return (
    <div className="app-shell">
      <Sidebar active={section} onChange={setSection} />
      <div className="app-main">
        <div className="view-container" key={section}>
          {renderView()}
        </div>
        <StatusBar section={section} />
      </div>
    </div>
  );
}
