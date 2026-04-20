import { useState } from 'react';

interface ToggleProps { checked: boolean; onChange: (v: boolean) => void }
function Toggle({ checked, onChange }: ToggleProps) {
  return (
    <label className="toggle" onClick={() => onChange(!checked)}>
      <input type="checkbox" checked={checked} readOnly />
      <div className="toggle-track" />
      <div className="toggle-knob" />
    </label>
  );
}

const fileKinds = [
  { label: 'Applications', exts: '.app, .ipa, .xpc', enabled: false },
  { label: 'Documents',    exts: '.pdf, .doc, .docx, .pages, .txt', enabled: true },
  { label: 'Spreadsheets', exts: '.xls, .xlsx, .numbers, .csv', enabled: false },
  { label: 'Images',       exts: '.jpg, .png, .heic, .raw, .tiff', enabled: true },
  { label: 'Movies',       exts: '.mp4, .mov, .m4v, .avi, .mkv', enabled: false },
  { label: 'Music',        exts: '.mp3, .aac, .m4a, .wav, .flac', enabled: false },
  { label: 'Archives',     exts: '.zip, .rar, .7z, .tar, .gz', enabled: true },
  { label: 'Code',         exts: '.swift, .py, .js, .ts, .go, .rs', enabled: false },
];

export default function Settings() {
  const [kinds, setKinds] = useState(fileKinds);
  const [prefs, setPrefs] = useState({
    backgroundMonitor: true,
    notifications: true,
    noDockIcon: true,
    launchOnLogin: false,
    autoScan: false,
    scanInterval: '7',
    theme: 'dark' as 'dark' | 'light' | 'system',
  });

  function toggleKind(idx: number) {
    setKinds((p) => p.map((k, i) => i === idx ? { ...k, enabled: !k.enabled } : k));
  }

  function togglePref(key: keyof typeof prefs, value: boolean) {
    setPrefs((p) => ({ ...p, [key]: value }));
  }

  return (
    <>
      <div className="view-header">
        <h1 className="view-title">Settings</h1>
        <p className="view-subtitle">Configure Cleanify behavior and file kind permissions.</p>
      </div>

      {/* General */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-title">General</div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Background Monitor</div>
            <div className="setting-desc">Continuously watch Downloads, Desktop, and Trash for cleanup opportunities</div>
          </div>
          <Toggle checked={prefs.backgroundMonitor} onChange={(v) => togglePref('backgroundMonitor', v)} />
        </div>
        <div className="setting-row">
          <div>
            <div className="setting-label">System Notifications</div>
            <div className="setting-desc">Show alerts when duplicates are detected or large files age out</div>
          </div>
          <Toggle checked={prefs.notifications} onChange={(v) => togglePref('notifications', v)} />
        </div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Hide Dock Icon</div>
            <div className="setting-desc">Run exclusively from the menu bar</div>
          </div>
          <Toggle checked={prefs.noDockIcon} onChange={(v) => togglePref('noDockIcon', v)} />
        </div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Launch at Login</div>
            <div className="setting-desc">Start Cleanify automatically when you log in</div>
          </div>
          <Toggle checked={prefs.launchOnLogin} onChange={(v) => togglePref('launchOnLogin', v)} />
        </div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Automatic Scan</div>
            <div className="setting-desc">Run a full scan every {prefs.scanInterval} days</div>
          </div>
          <Toggle checked={prefs.autoScan} onChange={(v) => togglePref('autoScan', v)} />
        </div>
      </div>

      {/* Theme */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-title">Appearance</div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Theme</div>
            <div className="setting-desc">Window appearance</div>
          </div>
          <div className="row gap-8">
            {(['dark', 'light', 'system'] as const).map((t) => (
              <button
                key={t}
                className={`btn btn-sm ${prefs.theme === t ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setPrefs((p) => ({ ...p, theme: t }))}
                style={{ textTransform: 'capitalize' }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* File Kind Selector */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-title">File Kind Permissions</div>
        <p style={{ fontSize: 12.5, color: 'var(--cl-text-secondary)', marginBottom: 14, lineHeight: 1.6 }}>
          Choose which file categories Cleanify is allowed to analyze. Unchecked categories are
          completely excluded — metadata cache is purged for those file types.
        </p>
        {kinds.map((k, i) => (
          <div key={k.label} className="setting-row">
            <div>
              <div className="setting-label">{k.label}</div>
              <div className="setting-desc" style={{ fontFamily: 'monospace', fontSize: 11 }}>{k.exts}</div>
            </div>
            <Toggle checked={k.enabled} onChange={() => toggleKind(i)} />
          </div>
        ))}
      </div>

      {/* Privacy summary */}
      <div className="card" style={{ borderColor: 'var(--cl-accent-border)', background: 'var(--cl-accent-dim)' }}>
        <div className="card-title" style={{ color: 'var(--cl-accent)' }}>Privacy Guarantee</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {[
            '100% local operation — zero network transmission',
            'No telemetry, no crash reporting, no analytics',
            'File content is never read — metadata only',
            'Protected paths are always excluded from deletion',
            'All file access is logged locally in the audit trail',
          ].map((line) => (
            <div key={line} className="row gap-8">
              <span style={{ color: 'var(--cl-accent)', fontSize: 13 }}>✓</span>
              <span style={{ fontSize: 12.5, color: 'var(--cl-text-secondary)' }}>{line}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
