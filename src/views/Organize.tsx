const schemes = [
  { id: 'date',    label: 'Date-Based',       icon: '📅', desc: '/2026/01-January/, /2026/02-February/', active: false },
  { id: 'type',    label: 'Type-Based',        icon: '🗂', desc: '/Documents/, /Images/Raw/, /Videos/4K/', active: false },
  { id: 'hybrid',  label: 'Hybrid (Date+Type)', icon: '⚡', desc: '/2026/Images/, /2026/Videos/, …', active: true },
  { id: 'project', label: 'Project-Centric',   icon: '📁', desc: '/Active Projects/, /Dormant Projects/', active: false },
];

export default function Organize() {
  return (
    <>
      <div className="view-header">
        <div className="row-between">
          <div>
            <h1 className="view-title">Organize</h1>
            <p className="view-subtitle">Propose intelligent file reorganization — always preview before execute.</p>
          </div>
          <button className="btn btn-primary btn-sm">Preview Reorganization</button>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--cl-text-primary)', marginBottom: 10 }}>
          Organization Scheme
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {schemes.map((s) => (
            <div
              key={s.id}
              className="card card-sm"
              style={{
                borderColor: s.active ? 'var(--cl-accent-border)' : undefined,
                background: s.active ? 'var(--cl-accent-dim)' : undefined,
                cursor: 'pointer',
              }}
            >
              <div className="row gap-8" style={{ marginBottom: 6 }}>
                <span style={{ fontSize: 18 }}>{s.icon}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: s.active ? 'var(--cl-accent)' : 'var(--cl-text-primary)' }}>
                  {s.label}
                </span>
                {s.active && <span className="badge badge-accent">Selected</span>}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--cl-text-muted)', fontFamily: 'monospace' }}>
                {s.desc}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-title">Reversibility & Audit</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { label: 'Every move is recorded and reversible for 30 days', icon: '↩' },
            { label: 'Preview full reorganization before any execution', icon: '👁' },
            { label: 'Instant revert — one click restores original layout', icon: '⚡' },
            { label: 'Selective revert — restore specific files without affecting others', icon: '🎯' },
          ].map((r) => (
            <div key={r.label} className="row gap-8">
              <span style={{ fontSize: 14, color: 'var(--cl-accent)' }}>{r.icon}</span>
              <span style={{ fontSize: 13, color: 'var(--cl-text-secondary)' }}>{r.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="empty-state" style={{ padding: '40px 20px' }}>
        <div className="empty-icon">🗂</div>
        <div className="empty-title">Select a location to organize</div>
        <div className="empty-desc">
          Choose a folder and scheme, then preview the proposed reorganization before anything moves.
        </div>
        <button className="btn btn-secondary btn-sm" style={{ marginTop: 8 }}>Choose Folder…</button>
      </div>
    </>
  );
}
