import type { ReactElement } from 'react';
import type { NavSection } from '../types';

interface SidebarProps {
  active: NavSection;
  onChange: (section: NavSection) => void;
}

const navItems: { id: NavSection; label: string; icon: ReactElement }[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="1" y="1" width="6" height="6" rx="1.5" />
        <rect x="9" y="1" width="6" height="6" rx="1.5" />
        <rect x="1" y="9" width="6" height="6" rx="1.5" />
        <rect x="9" y="9" width="6" height="6" rx="1.5" />
      </svg>
    ),
  },
  {
    id: 'duplicates',
    label: 'Duplicates',
    icon: (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="4" y="4" width="10" height="10" rx="2" />
        <path d="M2 10V3a1 1 0 0 1 1-1h7" />
      </svg>
    ),
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M1 4a1 1 0 0 1 1-1h3l1.5 2H14a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V4z" />
      </svg>
    ),
  },
  {
    id: 'organize',
    label: 'Organize',
    icon: (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M1 4h14M1 8h10M1 12h6" strokeLinecap="round" />
        <path d="M14 9l-2 2 2 2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 11h2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'cleanup',
    label: 'Cleanup',
    icon: (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M5 2h6l1 3H4L5 2z" strokeLinejoin="round" />
        <path d="M3 5h10l-1 9H4L3 5z" />
        <path d="M6.5 8v4M9.5 8v4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M1 12l4-5 3 2 4-6 3 2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="8" cy="8" r="2.5" />
        <path
          d="M8 1v1.5M8 13.5V15M15 8h-1.5M2.5 8H1M12.95 3.05l-1.06 1.06M4.11 11.89l-1.06 1.06M12.95 12.95l-1.06-1.06M4.11 4.11L3.05 3.05"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

export default function Sidebar({ active, onChange }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M10 2C10 2 7 2 5 5C3 8 4 12 7 13C10 14 13 12 13 9C13 6 11 4 10 2Z"
              fill="#0d0d12"
              stroke="#0d0d12"
              strokeWidth="0.5"
            />
            <path d="M6 8C6 8 7 10 9 10" stroke="#0d0d12" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
        <span className="sidebar-logo-text">Cleanify</span>
      </div>

      <span className="nav-section-label">Main</span>
      {navItems.slice(0, 5).map((item) => (
        <div
          key={item.id}
          className={`nav-item${active === item.id ? ' active' : ''}`}
          onClick={() => onChange(item.id)}
        >
          {item.icon}
          {item.label}
        </div>
      ))}

      <span className="nav-section-label">More</span>
      {navItems.slice(5).map((item) => (
        <div
          key={item.id}
          className={`nav-item${active === item.id ? ' active' : ''}`}
          onClick={() => onChange(item.id)}
        >
          {item.icon}
          {item.label}
        </div>
      ))}

      <div className="sidebar-spacer" />
      <div className="sidebar-version">v1.0.0 · Privacy-first</div>
    </aside>
  );
}
