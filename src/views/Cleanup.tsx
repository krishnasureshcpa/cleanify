import { useState, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';
import type { ScanResult, FileEntry, DeleteResult } from '../types';
import { formatBytes, formatDate, fileIcon } from '../utils/format';

type ScanCategory = 'caches' | 'logs' | 'trash' | 'downloads';

interface ScanCategory_ {
  id: ScanCategory;
  label: string;
  icon: string;
  bg: string;
  desc: string;
}

const CATEGORIES: ScanCategory_[] = [
  { id: 'caches',    label: 'Caches',    icon: '⚡', bg: 'rgba(200,240,78,0.12)',  desc: 'App & system cache files' },
  { id: 'logs',      label: 'Logs',      icon: '📋', bg: 'rgba(100,180,255,0.1)',  desc: 'System & app log files' },
  { id: 'trash',     label: 'Trash',     icon: '🗑', bg: 'rgba(255,77,77,0.1)',    desc: 'Items in your Trash' },
  { id: 'downloads', label: 'Downloads', icon: '⬇', bg: 'rgba(255,159,10,0.1)',   desc: 'Files older than 90 days' },
];

interface ToastMsg { id: number; type: 'success' | 'error' | 'info'; text: string }

export default function Cleanup() {
  const [scanning, setScanning] = useState<Set<ScanCategory>>(new Set());
  const [results, setResults]   = useState<Partial<Record<ScanCategory, ScanResult>>>({});
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<ScanCategory | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting]       = useState(false);
  const [toasts, setToasts]           = useState<ToastMsg[]>([]);

  const addToast = useCallback((type: ToastMsg['type'], text: string) => {
    const id = Date.now();
    setToasts((p) => [...p, { id, type, text }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3500);
  }, []);

  async function runScan(cat: ScanCategory) {
    setScanning((p) => new Set(p).add(cat));
    try {
      let result: ScanResult;
      if (cat === 'trash') {
        result = await invoke<ScanResult>('scan_trash');
      } else if (cat === 'downloads') {
        result = await invoke<ScanResult>('scan_downloads');
      } else {
        const home = await invoke<string>('get_home_path');
        const path = cat === 'caches'
          ? `${home}/Library/Caches`
          : `${home}/Library/Logs`;
        result = await invoke<ScanResult>(cat === 'caches' ? 'scan_caches' : 'scan_logs', { path });
      }
      setResults((p) => ({ ...p, [cat]: result }));
      setActiveTab(cat);
      addToast('success', `${cat} scan complete — ${result.total_files} items, ${formatBytes(result.total_size)}`);
    } catch (e) {
      addToast('error', `Scan failed: ${String(e)}`);
    } finally {
      setScanning((p) => { const n = new Set(p); n.delete(cat); return n; });
    }
  }

  async function runAllScans() {
    for (const cat of CATEGORIES.map((c) => c.id)) {
      await runScan(cat);
    }
  }

  function toggleFile(path: string) {
    setSelected((p) => {
      const n = new Set(p);
      n.has(path) ? n.delete(path) : n.add(path);
      return n;
    });
  }

  function toggleAll(files: FileEntry[]) {
    const paths = files.map((f) => f.path);
    const allSelected = paths.every((p) => selected.has(p));
    setSelected((prev) => {
      const n = new Set(prev);
      if (allSelected) { paths.forEach((p) => n.delete(p)); }
      else             { paths.forEach((p) => n.add(p)); }
      return n;
    });
  }

  async function deleteSelected() {
    if (confirmText !== 'CLEAN') return;
    setDeleting(true);
    try {
      const paths = Array.from(selected);
      let result: DeleteResult;

      // Check if all selected are trash items → use empty_trash
      const activeResult = activeTab ? results[activeTab] : null;
      if (activeResult?.scan_type === 'trash' && paths.length === activeResult.files.length) {
        result = await invoke<DeleteResult>('empty_trash');
        addToast('success', `Trash emptied — ${result.deleted_files} items, ${formatBytes(result.deleted_size)} freed`);
      } else {
        result = await invoke<DeleteResult>('delete_files', { paths, confirmation: 'CLEAN' });
        addToast('success', `Deleted ${result.deleted_files} files · ${formatBytes(result.deleted_size)} freed`);
      }

      if (result.errors.length > 0) {
        addToast('error', `${result.errors.length} error(s): ${result.errors[0]}`);
      }

      // Refresh the scanned results
      setSelected(new Set());
      if (activeTab) await runScan(activeTab);
    } catch (e) {
      addToast('error', String(e));
    } finally {
      setDeleting(false);
      setConfirmOpen(false);
      setConfirmText('');
    }
  }

  async function emptyTrash() {
    setDeleting(true);
    try {
      const result = await invoke<DeleteResult>('empty_trash');
      addToast('success', `Trash emptied — ${result.deleted_files} items, ${formatBytes(result.deleted_size)} freed`);
      await runScan('trash');
    } catch (e) {
      addToast('error', String(e));
    } finally {
      setDeleting(false);
    }
  }

  const activeFiles = activeTab ? (results[activeTab]?.files ?? []) : [];
  const totalSelected = selected.size;
  const selectedSize  = activeFiles.filter((f) => selected.has(f.path)).reduce((a, f) => a + f.size, 0);

  return (
    <>
      <div className="view-header">
        <div className="row-between">
          <div>
            <h1 className="view-title">Cleanup</h1>
            <p className="view-subtitle">Scan and remove junk files safely.</p>
          </div>
          <div className="row gap-8">
            <button className="btn btn-secondary btn-sm" onClick={runAllScans}
              disabled={scanning.size > 0}>
              {scanning.size > 0
                ? <><span className="scan-card-spinner" style={{ width: 12, height: 12 }} />Scanning…</>
                : '⟳ Scan All'}
            </button>
            {results['trash'] && (
              <button className="btn btn-danger btn-sm" onClick={emptyTrash} disabled={deleting}>
                🗑 Empty Trash
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Scan category cards */}
      <div className="scan-grid">
        {CATEGORIES.map((cat) => {
          const res = results[cat.id];
          const isScanning = scanning.has(cat.id);
          return (
            <div
              key={cat.id}
              className={`scan-card${isScanning ? ' scanning' : ''}`}
              onClick={() => { if (!isScanning) runScan(cat.id); }}
            >
              <div className="row-between">
                <div className="scan-card-icon" style={{ background: cat.bg }}>{cat.icon}</div>
                {isScanning && <div className="scan-card-spinner" />}
                {res && !isScanning && (
                  <span className="badge badge-accent">{res.total_files}</span>
                )}
              </div>
              <div>
                <div className="scan-card-title">{cat.label}</div>
                <div className="scan-card-desc">{cat.desc}</div>
              </div>
              {res ? (
                <div className="scan-card-result">
                  {formatBytes(res.total_size)} · {res.total_files} items
                </div>
              ) : (
                <div style={{ fontSize: 11, color: 'var(--cl-text-muted)' }}>
                  {isScanning ? 'Scanning…' : 'Click to scan'}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Tab bar */}
      {Object.keys(results).length > 0 && (
        <div className="row gap-8" style={{ marginBottom: 12, borderBottom: '1px solid var(--cl-border)', paddingBottom: 8 }}>
          {CATEGORIES.filter((c) => results[c.id]).map((c) => (
            <button
              key={c.id}
              className={`btn btn-sm ${activeTab === c.id ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setActiveTab(c.id)}
            >
              {c.icon} {c.label}
              <span className="badge badge-muted" style={{ marginLeft: 4 }}>
                {results[c.id]!.total_files}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* File list for active tab */}
      {activeTab && results[activeTab] && (
        <div className="card" style={{ padding: 0 }}>
          {/* List header */}
          <div className="row-between" style={{ padding: '12px 16px', borderBottom: '1px solid var(--cl-border)' }}>
            <div className="row gap-8">
              <div
                className={`file-item-check${activeFiles.every((f) => selected.has(f.path)) && activeFiles.length > 0 ? ' checked' : ''}`}
                onClick={() => toggleAll(activeFiles)}
              />
              <span style={{ fontSize: 12.5, color: 'var(--cl-text-secondary)' }}>
                {activeFiles.length} items · {formatBytes(results[activeTab]!.total_size)}
              </span>
            </div>
            {totalSelected > 0 && (
              <div className="row gap-8">
                <span style={{ fontSize: 12, color: 'var(--cl-text-secondary)' }}>
                  {totalSelected} selected · {formatBytes(selectedSize)}
                </span>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => setConfirmOpen(true)}
                >
                  Delete Selected
                </button>
              </div>
            )}
          </div>

          {activeFiles.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✨</div>
              <div className="empty-title">All clean!</div>
              <div className="empty-desc">No {activeTab} files found in the scanned locations.</div>
            </div>
          ) : (
            <div className="file-list" style={{ maxHeight: 320, overflowY: 'auto' }}>
              {activeFiles.map((file) => (
                <div
                  key={file.path}
                  className={`file-item${selected.has(file.path) ? ' selected' : ''}`}
                  onClick={() => toggleFile(file.path)}
                >
                  <div
                    className={`file-item-check${selected.has(file.path) ? ' checked' : ''}`}
                    onClick={(e) => { e.stopPropagation(); toggleFile(file.path); }}
                  />
                  <span className="file-item-icon">{fileIcon(file.file_type, file.is_dir)}</span>
                  <div className="file-item-info">
                    <div className="file-item-name">{file.name}</div>
                    <div className="file-item-path">{file.path}</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
                    <span className="file-item-size">{formatBytes(file.size)}</span>
                    <span style={{ fontSize: 10, color: 'var(--cl-text-muted)' }}>
                      {formatDate(file.modified)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!activeTab && Object.keys(results).length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <div className="empty-title">No scans run yet</div>
          <div className="empty-desc">Click a category card above or "Scan All" to start finding junk files.</div>
        </div>
      )}

      {/* Confirm modal */}
      {confirmOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-title">⚠ Confirm Deletion</div>
            <div className="modal-body">
              You are about to delete <strong style={{ color: 'var(--cl-text-primary)' }}>{totalSelected} files</strong> ({formatBytes(selectedSize)}).
              This action cannot be undone.
              <br /><br />
              Type <strong style={{ color: 'var(--cl-danger)', fontFamily: 'monospace' }}>CLEAN</strong> to confirm:
            </div>
            <input
              className="modal-input"
              placeholder="CLEAN"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              autoFocus
            />
            <div className="modal-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => { setConfirmOpen(false); setConfirmText(''); }}>
                Cancel
              </button>
              <button
                className="btn btn-danger btn-sm"
                disabled={confirmText !== 'CLEAN' || deleting}
                onClick={deleteSelected}
              >
                {deleting ? 'Deleting…' : 'Delete Files'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.type === 'success' ? '✓' : t.type === 'error' ? '✕' : 'ℹ'} {t.text}
          </div>
        ))}
      </div>
    </>
  );
}
