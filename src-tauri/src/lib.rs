use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use std::time::UNIX_EPOCH;
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Manager,
};
use thiserror::Error;
use walkdir::WalkDir;

#[derive(Error, Debug)]
pub enum CleanifyError {
    #[error("Path is protected: {0}")]
    ProtectedPath(String),
    #[error("File not found: {0}")]
    FileNotFound(String),
    #[error("Permission denied: {0}")]
    PermissionDenied(String),
    #[error("IO error: {0}")]
    IoError(#[from] std::io::Error),
    #[error("Invalid path: {0}")]
    InvalidPath(String),
}

impl Serialize for CleanifyError {
    fn serialize<S>(&self, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: serde::Serializer,
    {
        serializer.serialize_str(&self.to_string())
    }
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct FileEntry {
    pub path: String,
    pub name: String,
    pub size: u64,
    pub is_dir: bool,
    pub modified: Option<i64>,
    pub created: Option<i64>,
    pub file_type: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ScanResult {
    pub scan_type: String,
    pub total_files: u64,
    pub total_size: u64,
    pub files: Vec<FileEntry>,
    pub scan_path: String,
    pub scanned_at: i64,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct DiskInfo {
    pub total_space: u64,
    pub available_space: u64,
    pub used_space: u64,
    pub percent_used: f64,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct MemoryInfo {
    pub total: u64,
    pub used: u64,
    pub free: u64,
    pub wired: u64,
    pub compressed: u64,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct DeleteResult {
    pub deleted_files: u64,
    pub deleted_size: u64,
    pub errors: Vec<String>,
}

const PROTECTED_PATHS: &[&str] = &[
    "/System", "/usr", "/bin", "/sbin", "/etc", "/var/db", "/private/var/db",
    "/Library/Keychains", "/Library/Application Support/com.apple",
];

fn is_protected_path(path: &str) -> bool {
    let path_lower = path.to_lowercase();
    for protected in PROTECTED_PATHS {
        if path_lower.starts_with(&protected.to_lowercase()) {
            return true;
        }
    }
    path_lower.contains("/library/keychains")
}

fn validate_path(path: &str) -> Result<(), CleanifyError> {
    if is_protected_path(path) {
        return Err(CleanifyError::ProtectedPath(path.to_string()));
    }
    if !PathBuf::from(path).exists() {
        return Err(CleanifyError::FileNotFound(path.to_string()));
    }
    Ok(())
}

#[tauri::command]
pub fn get_disk_info(path: String) -> Result<DiskInfo, CleanifyError> {
    validate_path(&path)?;
    let output = std::process::Command::new("df")
        .arg("-k")
        .arg(&path)
        .output()
        .map_err(|e| CleanifyError::IoError(e))?;
    
    let output_str = String::from_utf8_lossy(&output.stdout);
    let mut lines = output_str.lines();
    lines.next();
    
    if let Some(line) = lines.next() {
        let parts: Vec<&str> = line.split_whitespace().collect();
        if parts.len() >= 4 {
            let total: u64 = parts[1].parse().unwrap_or(0) * 1024;
            let available: u64 = parts[3].parse().unwrap_or(0) * 1024;
            let used = total.saturating_sub(available);
            let percent = if total > 0 { (used as f64 / total as f64) * 100.0 } else { 0.0 };
            return Ok(DiskInfo { total_space: total, available_space: available, used_space: used, percent_used: percent });
        }
    }
    Err(CleanifyError::InvalidPath("Could not read disk info".to_string()))
}

#[tauri::command]
pub fn get_memory_info() -> Result<MemoryInfo, String> {
    let output = std::process::Command::new("vm_stat")
        .output()
        .map_err(|e| e.to_string())?;
    let output_str = String::from_utf8_lossy(&output.stdout);
    let mut total: u64 = 0;
    let mut free: u64 = 0;
    let mut wired: u64 = 0;
    let mut compressed: u64 = 0;
    
    for line in output_str.lines() {
        let line = line.trim();
        if let Some(val) = line.split(':').nth(1) {
            let val = val.trim().trim_end_matches('.').parse::<u64>().unwrap_or(0) * 4096;
            if line.starts_with("Pages total:") { total = val; }
            else if line.starts_with("Pages free:") { free = val; }
            else if line.starts_with("Pages wired:") { wired = val; }
            else if line.starts_with("Pages compressed:") { compressed = val; }
        }
    }
    Ok(MemoryInfo { total, used: total.saturating_sub(free), free, wired, compressed })
}

#[tauri::command]
pub fn scan_caches(path: String) -> Result<ScanResult, CleanifyError> {
    validate_path(&path)?;
    let mut files = Vec::new();
    let mut total_size: u64 = 0;
    let mut total_files: u64 = 0;
    let cache_exts = ["cache", "log", "tmp", "temp"];
    
    for entry in WalkDir::new(&path).max_depth(5).into_iter().filter_map(|e| e.ok()) {
        let entry_path = entry.path();
        let path_str = entry_path.to_string_lossy().to_string();
        if path_str.contains("/.") || is_protected_path(&path_str) { continue; }
        
        let name = entry_path.file_name().map(|n| n.to_string_lossy().to_string()).unwrap_or_default();
        let is_dir = entry.file_type().is_dir();
        
        if is_dir || cache_exts.iter().any(|e| name.ends_with(e)) || name == "Caches" || name == "Logs" || name == "tmp" {
            if let Ok(metadata) = entry.metadata() {
                let size = metadata.len();
                let modified = metadata.modified().ok().and_then(|t| t.duration_since(UNIX_EPOCH).ok()).map(|d| d.as_secs() as i64);
                let created = metadata.created().ok().and_then(|t| t.duration_since(UNIX_EPOCH).ok()).map(|d| d.as_secs() as i64);
                let file_type = if is_dir { "directory".to_string() } else { entry_path.extension().map(|e| e.to_string_lossy().to_string()).unwrap_or_else(|| "unknown".to_string()) };
                total_size += size;
                total_files += 1;
                files.push(FileEntry { path: path_str, name, size, is_dir, modified, created, file_type });
            }
        }
    }
    Ok(ScanResult { scan_type: "caches".to_string(), total_files, total_size, files, scan_path: path, scanned_at: chrono::Utc::now().timestamp() })
}

#[tauri::command]
pub fn scan_logs(path: String) -> Result<ScanResult, CleanifyError> {
    validate_path(&path)?;
    let mut files = Vec::new();
    let mut total_size: u64 = 0;
    let mut total_files: u64 = 0;
    
    for entry in WalkDir::new(&path).max_depth(4).into_iter().filter_map(|e| e.ok()) {
        let entry_path = entry.path();
        let path_str = entry_path.to_string_lossy().to_string();
        if path_str.contains("/.") || is_protected_path(&path_str) { continue; }
        let name = entry_path.file_name().map(|n| n.to_string_lossy().to_string()).unwrap_or_default();
        
        if name.ends_with(".log") || name.ends_with(".logs") || name.contains("log") {
            if let Ok(metadata) = entry.metadata() {
                let size = metadata.len();
                let modified = metadata.modified().ok().and_then(|t| t.duration_since(UNIX_EPOCH).ok()).map(|d| d.as_secs() as i64);
                let created = metadata.created().ok().and_then(|t| t.duration_since(UNIX_EPOCH).ok()).map(|d| d.as_secs() as i64);
                total_size += size;
                total_files += 1;
                files.push(FileEntry { path: path_str, name, size, is_dir: false, modified, created, file_type: "log".to_string() });
            }
        }
    }
    Ok(ScanResult { scan_type: "logs".to_string(), total_files, total_size, files, scan_path: path, scanned_at: chrono::Utc::now().timestamp() })
}

#[tauri::command]
pub fn scan_trash() -> Result<ScanResult, CleanifyError> {
    let trash_path = dirs::home_dir().map(|h| h.join(".Trash")).ok_or_else(|| CleanifyError::InvalidPath("Cannot find trash".to_string()))?;
    let trash_str = trash_path.to_string_lossy().to_string();
    validate_path(&trash_str)?;
    let mut files = Vec::new();
    let mut total_size: u64 = 0;
    let mut total_files: u64 = 0;
    
    for entry in WalkDir::new(&trash_path).max_depth(1).into_iter().filter_map(|e| e.ok()) {
        let entry_path = entry.path();
        if entry_path == trash_path { continue; }
        let path_str = entry_path.to_string_lossy().to_string();
        let name = entry_path.file_name().map(|n| n.to_string_lossy().to_string()).unwrap_or_default();
        
        if let Ok(metadata) = entry.metadata() {
            let size = metadata.len();
            let modified = metadata.modified().ok().and_then(|t| t.duration_since(UNIX_EPOCH).ok()).map(|d| d.as_secs() as i64);
            let created = metadata.created().ok().and_then(|t| t.duration_since(UNIX_EPOCH).ok()).map(|d| d.as_secs() as i64);
            let is_dir = metadata.is_dir();
            total_size += size;
            total_files += 1;
            files.push(FileEntry { path: path_str, name, size, is_dir, modified, created, file_type: if is_dir { "directory".to_string() } else { entry_path.extension().map(|e| e.to_string_lossy().to_string()).unwrap_or_else(|| "unknown".to_string()) } });
        }
    }
    Ok(ScanResult { scan_type: "trash".to_string(), total_files, total_size, files, scan_path: trash_str, scanned_at: chrono::Utc::now().timestamp() })
}

#[tauri::command]
pub fn scan_downloads() -> Result<ScanResult, CleanifyError> {
    let downloads_path = dirs::download_dir().ok_or_else(|| CleanifyError::InvalidPath("Cannot find downloads".to_string()))?;
    let downloads_str = downloads_path.to_string_lossy().to_string();
    validate_path(&downloads_str)?;
    let mut files = Vec::new();
    let mut total_size: u64 = 0;
    let mut total_files: u64 = 0;
    let ninety_days_ago = chrono::Utc::now().timestamp() - (90 * 24 * 60 * 60);
    
    for entry in WalkDir::new(&downloads_path).max_depth(1).into_iter().filter_map(|e| e.ok()) {
        let entry_path = entry.path();
        if entry_path == downloads_path { continue; }
        let path_str = entry_path.to_string_lossy().to_string();
        let name = entry_path.file_name().map(|n| n.to_string_lossy().to_string()).unwrap_or_default();
        
        if let Ok(metadata) = entry.metadata() {
            let modified = metadata.modified().ok().and_then(|t| t.duration_since(UNIX_EPOCH).ok()).map(|d| d.as_secs() as i64);
            if let Some(m) = modified {
                if m < ninety_days_ago {
                    let size = metadata.len();
                    let created = metadata.created().ok().and_then(|t| t.duration_since(UNIX_EPOCH).ok()).map(|d| d.as_secs() as i64);
                    let is_dir = metadata.is_dir();
                    total_size += size;
                    total_files += 1;
                    files.push(FileEntry { path: path_str, name, size, is_dir, modified: Some(m), created, file_type: if is_dir { "directory".to_string() } else { entry_path.extension().map(|e| e.to_string_lossy().to_string()).unwrap_or_else(|| "unknown".to_string()) } });
                }
            }
        }
    }
    Ok(ScanResult { scan_type: "old_downloads".to_string(), total_files, total_size, files, scan_path: downloads_str, scanned_at: chrono::Utc::now().timestamp() })
}

#[tauri::command]
pub fn delete_files(paths: Vec<String>, confirmation: String) -> Result<DeleteResult, CleanifyError> {
    if confirmation != "CLEAN" {
        return Err(CleanifyError::PermissionDenied("Requires typed 'CLEAN' confirmation".to_string()));
    }
    let mut deleted_files: u64 = 0;
    let mut deleted_size: u64 = 0;
    let mut errors = Vec::new();
    
    for path in paths {
        if is_protected_path(&path) { errors.push(format!("Protected: {}", path)); continue; }
        let pb = PathBuf::from(&path);
        if !pb.exists() { errors.push(format!("Not found: {}", path)); continue; }
        let size = fs::metadata(&pb).map(|m| m.len()).unwrap_or(0);
        let result = if pb.is_dir() { fs::remove_dir_all(&pb) } else { fs::remove_file(&pb) };
        match result {
            Ok(_) => { deleted_files += 1; deleted_size += size; }
            Err(e) => { errors.push(format!("{}: {}", path, e)); }
        }
    }
    Ok(DeleteResult { deleted_files, deleted_size, errors })
}

#[tauri::command]
pub fn empty_trash() -> Result<DeleteResult, CleanifyError> {
    let trash_path = dirs::home_dir().map(|h| h.join(".Trash")).ok_or_else(|| CleanifyError::InvalidPath("Cannot find trash".to_string()))?;
    let trash_str = trash_path.to_string_lossy().to_string();
    validate_path(&trash_str)?;
    let mut deleted_files: u64 = 0;
    let mut deleted_size: u64 = 0;
    let mut errors = Vec::new();
    
    for entry in WalkDir::new(&trash_path).max_depth(1).into_iter().filter_map(|e| e.ok()) {
        let entry_path = entry.path();
        if entry_path == trash_path { continue; }
        let path_str = entry_path.to_string_lossy().to_string();
        let size = fs::metadata(entry_path).map(|m| m.len()).unwrap_or(0);
        let result = if entry_path.is_dir() { fs::remove_dir_all(entry_path) } else { fs::remove_file(entry_path) };
        match result {
            Ok(_) => { deleted_files += 1; deleted_size += size; }
            Err(e) => { errors.push(format!("{}: {}", path_str, e)); }
        }
    }
    Ok(DeleteResult { deleted_files, deleted_size, errors })
}

#[tauri::command]
pub fn get_home_path() -> Result<String, CleanifyError> {
    dirs::home_dir().map(|p| p.to_string_lossy().to_string()).ok_or_else(|| CleanifyError::InvalidPath("Cannot find home".to_string()))
}

#[tauri::command]
pub fn get_downloads_path() -> Result<String, CleanifyError> {
    dirs::download_dir().map(|p| p.to_string_lossy().to_string()).ok_or_else(|| CleanifyError::InvalidPath("Cannot find downloads".to_string()))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(tauri_plugin_log::Builder::default().level(log::LevelFilter::Info).build())?;
            }
            let quit = MenuItem::with_id(app, "quit", "Quit Cleanify", true, None::<&str>)?;
            let show = MenuItem::with_id(app, "show", "Show Window", true, None::<&str>)?;
            let scan = MenuItem::with_id(app, "scan", "Scan Now", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show, &scan, &quit])?;
            let _tray = TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .menu(&menu)
                .menu_on_left_click(false)
                .on_menu_event(|app, event| {
                    match event.id.as_ref() {
                        "quit" => app.exit(0),
                        "show" => { if let Some(window) = app.get_webview_window("main") { let _ = window.show(); let _ = window.set_focus(); } }
                        "scan" => { if let Some(window) = app.get_webview_window("main") { let _ = window.emit("trigger-scan", ()); } }
                        _ => {}
                    }
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = event {
                        let app = tray.app_handle();
                        if let Some(window) = app.get_webview_window("main") { let _ = window.show(); let _ = window.set_focus(); }
                    }
                })
                .build(app)?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_disk_info,
            get_memory_info,
            scan_caches,
            scan_logs,
            scan_trash,
            scan_downloads,
            delete_files,
            empty_trash,
            get_home_path,
            get_downloads_path,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}