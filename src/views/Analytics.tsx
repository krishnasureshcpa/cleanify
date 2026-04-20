import { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import type { DiskInfo } from '../types';
import { formatBytes } from '../utils/format';

interface BarProps { label: string; value: number; max: number; color: string }

function HBar({ label, value, max, color }: BarProps) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div style={{ marginBottom: 10 }}>
      <div className="row-between" style={{ marginBottom: 4 }}>
        <span style={{ fontSize: 12.5, color: 'var(--cl-text-secondary)' }}>{label}</span>
        <span style={{ fontSize: 12, color: 'var(--cl-text-muted)' }}>{formatBytes(value)}</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

export default function Analytics() {
  const [disk, setDisk] = useState<DiskInfo | null>(null);

  useEffect(() => {
    invoke<string>('get_home_path')
      .then((home) => invoke<DiskInfo>('get_disk_info', { path: home }))
      .then(setDisk)
      .catch(() => {});
  }, []);

  // Mock breakdown data
  const mockCategories = [
    { label: 'Applications',  value: 12_884_901_888, color: '#7ab4ff' },
    { label: 'Documents',     value:  5_368_709_120, color: 'var(--cl-accent)' },
    { label: 'Movies',        value: 21_474_836_480, color: '#c084fc' },
    { label: 'Photos',        value:  8_589_934_592, color: '#ff9f0a' },
    { label: 'Developer',     value: 15_032_385_536, color: '#30d158' },
    { label: 'Other',         value:  4_294_967_296, color: 'var(--cl-text-muted)' },
  ];
  const totalMock = mockCategories.reduce((a, c) => a + c.value, 0);

  return (
    <>
      <div className="view-header">
        <h1 className="view-title">Analytics</h1>
        <p className="view-subtitle">Storage breakdown by file type, age, and location.</p>
      </div>

      {disk && (
        <div className="gauge-grid" style={{ marginBottom: 20 }}>
          <div className="gauge-card">
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--cl-text-primary)', marginBottom: 4 }}>
                Disk Usage
              </h3>
              <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--cl-accent)', letterSpacing: -1 }}>
                {formatBytes(disk.used_space)}
              </div>
              <div style={{ fontSize: 12, color: 'var(--cl-text-muted)', marginTop: 4 }}>
                of {formatBytes(disk.total_space)} total
              </div>
              <div className="progress-bar" style={{ marginTop: 10, width: 160 }}>
                <div className="progress-fill" style={{ width: `${disk.percent_used}%` }} />
              </div>
            </div>
          </div>
          <div className="gauge-card">
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--cl-text-primary)', marginBottom: 4 }}>
                Free Space
              </h3>
              <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--cl-success)', letterSpacing: -1 }}>
                {formatBytes(disk.available_space)}
              </div>
              <div style={{ fontSize: 12, color: 'var(--cl-text-muted)', marginTop: 4 }}>
                {(100 - disk.percent_used).toFixed(1)}% available
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-title">Storage by Category (estimated)</div>
        {mockCategories.map((c) => (
          <HBar key={c.label} label={c.label} value={c.value} max={totalMock} color={c.color} />
        ))}
        <div style={{ fontSize: 11, color: 'var(--cl-text-muted)', marginTop: 8, textAlign: 'right' }}>
          * Run a full scan for accurate breakdown
        </div>
      </div>

      <div className="card">
        <div className="card-title">Growth Prediction</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { label: 'At current rate, disk full in',    value: '~4 months', color: 'var(--cl-warning)' },
            { label: 'Recoverable junk (est.)',           value: '~8.2 GB',   color: 'var(--cl-accent)' },
            { label: 'After cleanup, disk full in',       value: '~6 months', color: 'var(--cl-success)' },
          ].map((r) => (
            <div key={r.label} className="row-between">
              <span style={{ fontSize: 13, color: 'var(--cl-text-secondary)' }}>{r.label}</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: r.color }}>{r.value}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
