const mockProjects = [
  { name: 'cleanify',        lang: 'Rust + TypeScript', lastModified: '2 hours ago',   status: 'active',   size: '48.2 MB', indicator: '.git + Cargo.toml + package.json' },
  { name: 'portfolio-2025',  lang: 'TypeScript + React', lastModified: '3 days ago',   status: 'active',   size: '124 MB',  indicator: '.git + package.json' },
  { name: 'ml-experiments',  lang: 'Python',             lastModified: '47 days ago',  status: 'dormant',  size: '2.1 GB',  indicator: '.git + requirements.txt' },
  { name: 'old-php-project', lang: 'PHP',                lastModified: '182 days ago', status: 'dormant',  size: '340 MB',  indicator: '.git + composer.json' },
  { name: 'ios-prototype',   lang: 'Swift',              lastModified: '91 days ago',  status: 'dormant',  size: '890 MB',  indicator: '.git + *.xcodeproj' },
];

export default function Projects() {
  return (
    <>
      <div className="view-header">
        <div className="row-between">
          <div>
            <h1 className="view-title">Projects</h1>
            <p className="view-subtitle">Detect and protect development projects from accidental deletion.</p>
          </div>
          <button className="btn btn-primary btn-sm">⟳ Scan Projects</button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-title">Project Detection</div>
        <p style={{ fontSize: 12.5, color: 'var(--cl-text-secondary)', lineHeight: 1.7 }}>
          Cleanify scans for <strong style={{ color: 'var(--cl-text-primary)' }}>25+ project indicators</strong>:
          .git, package.json, Cargo.toml, Podfile, requirements.txt, Gemfile, go.mod, and more.
          Projects inactive for 90+ days are classified as <span className="badge badge-muted" style={{ verticalAlign: 'middle' }}>dormant</span>,
          never suggested for deletion — only archival.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {mockProjects.map((p) => (
          <div key={p.name} className="card card-sm">
            <div className="row-between">
              <div className="row gap-12">
                <span style={{ fontSize: 20 }}>📁</span>
                <div>
                  <div className="row gap-8" style={{ marginBottom: 2 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--cl-text-primary)' }}>
                      {p.name}
                    </span>
                    <span className={`badge ${p.status === 'active' ? 'badge-success' : 'badge-muted'}`}>
                      {p.status}
                    </span>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--cl-text-secondary)' }}>
                    {p.lang} · {p.indicator}
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 12.5, color: 'var(--cl-text-secondary)' }}>{p.size}</div>
                <div style={{ fontSize: 11, color: 'var(--cl-text-muted)', marginTop: 2 }}>
                  Modified {p.lastModified}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="empty-state" style={{ marginTop: 20, padding: '30px 20px' }}>
        <div className="empty-icon">📦</div>
        <div className="empty-title">Scan your filesystem for projects</div>
        <div className="empty-desc">Preview data shown above. Run a real scan to detect all development projects on your machine.</div>
      </div>
    </>
  );
}
