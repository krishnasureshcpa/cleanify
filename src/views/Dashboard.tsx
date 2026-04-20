import { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import type { DiskInfo, MemoryInfo } from '../types';
import { formatBytes } from '../utils/format';

interface GaugeProps {
  percent: number;
  color: string;
  label: string;
}

function GaugeRing({ percent, color, label }: GaugeProps) {
  const r = 30;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(percent, 100) / 100) * circ;
  return (
    <div className="gauge-ring">
      <svg width="72" height="72" viewBox="0 0 72 72">
        <circle className="gauge-ring-bg" cx="36" cy="36" r={r} />
        <circle
          className="gauge-ring-fill"
          cx="36"
          cy="36"
          r={r}
          stroke={color}
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="gauge-ring-label" style={{ color }}>
        {label}
      </div>
    </div>
  );
}

interface ScanSummaryItem {
  label: string;
  icon: string;
  bg: string;
  desc: string;
  action: string;
}

const scanItems: ScanSummaryItem[] = [
  { label: 'Caches', icon: '⚡', bg: 'rgba(200,240,78,0.12)', desc: 'App & system cache files', action: 'cleanup' },
  { label: 'Logs', icon: '📋', bg: 'rgba(100,180,255,0.1)', desc: 'System & app log files', action: 'cleanup' },
  { label: 'Trash', icon: '🗑', bg: 'rgba(255,77,77,0.1)', desc: 'Items in your Trash', action: 'cleanup' },
  { label: 'Downloads', icon: '⬇', bg: 'rgba(255,159,10,0.1)', desc: 'Files older than 90 days', action: 'cleanup' },
];

interface Props {
  onNavigate: (section: string) => void;
}

export default function Dashboard({ onNavigate }: Props) {
  const [disk, setDisk] = useState<DiskInfo | null>(null);
  const [memory, setMemory] = useState<MemoryInfo | null>(null);
  const [homePath, setHomePath] = useState<string>('/');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const home = await invoke<string>('get_home_path');
        setHomePath(home);
        const [d, m] = await Promise.all([
          invoke<DiskInfo>('get_disk_info', { path: home }),
          invoke<MemoryInfo>('get_memory_info'),
        ]);
        setDisk(d);
        setMemory(m);
      } catch (e) {
        setError(String(e));
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const diskPct = disk ? Math.round(disk.percent_used) : 0;
  const memPct = memory && memory.total > 0
    ? Math.round((memory.used / memory.total) * 100)
    : 0;

  const diskColor = diskPct > 85 ? 'var(--cl-danger)' : diskPct > 60 ? 'var(--cl-warning)' : 'var(--cl-accent)';
  const memColor  = memPct  > 85 ? 'var(--cl-danger)' : memPct  > 60 ? 'var(--cl-warning)' : '#7ab4ff';

  return (
    <>
      <div className="view-header">
        <h1 className="view-title">Dashboard</h1>
        <p className="view-subtitle">System overview · See nothing, know everything.</p>
      </div>

      {error && (
        <div className="card" style={{ borderColor: 'var(--cl-danger-border)', color: 'var(--cl-danger)', marginBottom: 16, fontSize: 13 }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="gauge-grid">
          {[0, 1].map((i) => (
            <div key={i} className="gauge-card" style={{ opacity: 0.4 }}>
              <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--cl-border-light)' }} />
              <div>
                <div style={{ height: 14, width: 80, background: 'var(--cl-border-light)', borderRadius: 4, marginBottom: 8 }} />
                <div style={{ height: 12, width: 120, background: 'var(--cl-border-light)', borderRadius: 4 }} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="gauge-grid">
          <div className="gauge-card">
            <GaugeRing percent={diskPct} color={diskColor} label={`${diskPct}%`} />
            <div className="gauge-info">
              <h3>Disk Storage</h3>
              <div className="gauge-detail">
                {disk ? (
                  <>
                    Used: {formatBytes(disk.used_space)}<br />
                    Free: {formatBytes(disk.available_space)}<br />
                    Total: {formatBytes(disk.total_space)}
                  </>
                ) : '—'}
              </div>
            </div>
          </div>

          <div className="gauge-card">
            <GaugeRing percent={memPct} color={memColor} label={`${memPct}%`} />
            <div className="gauge-info">
              <h3>Memory</h3>
              <div className="gauge-detail">
                {memory ? (
                  <>
                    Used: {formatBytes(memory.used)}<br />
                    Free: {formatBytes(memory.free)}<br />
                    Wired: {formatBytes(memory.wired)}
                  </>
                ) : '—'}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="row-between" style={{ marginBottom: 12 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--cl-text-primary)' }}>
          Scan Categories
        </span>
        <button className="btn btn-primary btn-sm" onClick={() => onNavigate('cleanup')}>
          Scan All
        </button>
      </div>

      <div className="scan-grid">
        {scanItems.map((item) => (
          <div key={item.label} className="scan-card" onClick={() => onNavigate('cleanup')}>
            <div className="scan-card-icon" style={{ background: item.bg }}>
              {item.icon}
            </div>
            <div>
              <div className="scan-card-title">{item.label}</div>
              <div className="scan-card-desc">{item.desc}</div>
            </div>
            <div style={{ fontSize: 11, color: 'var(--cl-text-muted)' }}>Click to scan →</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: 4 }}>
        <div className="card-title">Privacy Status</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { label: 'Metadata-only mode', status: 'active', color: 'var(--cl-success)' },
            { label: 'Zero network calls', status: 'verified', color: 'var(--cl-success)' },
            { label: 'Local processing only', status: 'active', color: 'var(--cl-success)' },
            { label: 'Protected paths guard', status: 'active', color: 'var(--cl-success)' },
          ].map((row) => (
            <div key={row.label} className="row-between">
              <span style={{ fontSize: 13, color: 'var(--cl-text-secondary)' }}>{row.label}</span>
              <span className="badge badge-success">{row.status}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 16, fontSize: 11, color: 'var(--cl-text-muted)', textAlign: 'right' }}>
        Home: {homePath}
      </div>
    </>
  );
}
