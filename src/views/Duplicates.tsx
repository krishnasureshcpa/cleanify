export default function Duplicates() {
  const mockGroups = [
    { id: 1, name: 'Vacation Photos 2024', count: 3, totalSize: 52_428_800, keepScore: 95, files: [
      { name: 'IMG_4821.HEIC', size: 18_874_368, quality: '4K · RAW', keep: true },
      { name: 'IMG_4821_edited.jpg', size: 16_777_216, quality: '4K · JPEG', keep: false },
      { name: 'IMG_4821_thumb.jpg', size: 2_097_152, quality: '1080p · JPEG', keep: false },
    ]},
    { id: 2, name: 'Project Report v3', count: 2, totalSize: 8_388_608, keepScore: 88, files: [
      { name: 'Report_Final_v3.pdf', size: 5_242_880, quality: '28 pages', keep: true },
      { name: 'Report_v2_backup.pdf', size: 3_145_728, quality: '24 pages', keep: false },
    ]},
  ];

  return (
    <>
      <div className="view-header">
        <div className="row-between">
          <div>
            <h1 className="view-title">Duplicates</h1>
            <p className="view-subtitle">Metadata-based quality scoring — no file content read.</p>
          </div>
          <button className="btn btn-primary btn-sm">⟳ Scan for Duplicates</button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-title">How it works</div>
        <p style={{ fontSize: 12.5, color: 'var(--cl-text-secondary)', lineHeight: 1.7 }}>
          Cleanify detects duplicates using <strong style={{ color: 'var(--cl-text-primary)' }}>metadata-only quality scoring</strong>:
          file size proximity, timestamp overlap (±5 min), filename similarity (Levenshtein), and
          quality metrics (resolution, codec, bitrate) — without reading a single byte of content.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {mockGroups.map((group) => (
          <div key={group.id} className="card" style={{ padding: 0 }}>
            <div className="row-between" style={{ padding: '14px 16px', borderBottom: '1px solid var(--cl-border)' }}>
              <div>
                <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--cl-text-primary)' }}>
                  {group.name}
                </span>
                <span style={{ fontSize: 12, color: 'var(--cl-text-secondary)', marginLeft: 8 }}>
                  {group.count} copies · {(group.totalSize / 1024 / 1024).toFixed(1)} MB total
                </span>
              </div>
              <span className="badge badge-accent">Quality score: {group.keepScore}%</span>
            </div>
            {group.files.map((file) => (
              <div key={file.name} className={`file-item${file.keep ? ' selected' : ''}`} style={{ padding: '10px 16px' }}>
                <span className="file-item-icon">🖼</span>
                <div className="file-item-info">
                  <div className="file-item-name">{file.name}</div>
                  <div className="file-item-path">{file.quality}</div>
                </div>
                <div className="row gap-8">
                  <span className="file-item-size">{(file.size / 1024 / 1024).toFixed(1)} MB</span>
                  {file.keep ? (
                    <span className="badge badge-success">Keep</span>
                  ) : (
                    <span className="badge badge-muted">Remove</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="empty-state" style={{ marginTop: 20, padding: '40px 20px' }}>
        <div className="empty-icon">🔍</div>
        <div className="empty-title">Full duplicate scan coming soon</div>
        <div className="empty-desc">
          Run a full scan to find all duplicate files using metadata quality scoring.
          Preview data shown above is for demonstration.
        </div>
        <button className="btn btn-secondary btn-sm" style={{ marginTop: 8 }}>Start Full Scan</button>
      </div>
    </>
  );
}
