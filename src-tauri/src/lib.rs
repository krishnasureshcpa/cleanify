use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Emitter, Manager,
};

mod types {
    use serde::{Deserialize, Serialize};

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
}

mod protected {
    const PROTECTED: &[&str] = &[
        "/System",
        "/usr",
        "/bin",
        "/sbin",
        "/etc",
        "/var/db",
        "/private/var/db",
        "/Library/Keychains",
        "/Library/Application Support/com.apple",
    ];

    pub fn is_protected(path: &str) -> bool {
        let p = path.to_lowercase();
        PROTECTED.iter().any(|pr| p.starts_with(&pr.to_lowercase()))
            || p.contains("/library/keychains")
    }

    pub fn validate(path: &str) -> Result<(), String> {
        if is_protected(path) {
            return Err(format!("Protected path: {path}"));
        }
        if !std::path::Path::new(path).exists() {
            return Err(format!("Not found: {path}"));
        }
        Ok(())
    }
}

mod commands {
    use super::{protected, types::*};
    use std::{fs, path::PathBuf, time::UNIX_EPOCH};
    use walkdir::WalkDir;

    #[tauri::command]
    pub fn get_disk_info(path: String) -> Result<DiskInfo, String> {
        protected::validate(&path)?;
        let out = std::process::Command::new("df")
            .args(["-k", &path])
            .output()
            .map_err(|e| e.to_string())?;
        let s = String::from_utf8_lossy(&out.stdout);
        let line = s.lines().nth(1).ok_or("no df output")?;
        let p: Vec<&str> = line.split_whitespace().collect();
        if p.len() < 4 {
            return Err("unexpected df output".into());
        }
        let total: u64 = p[1].parse().unwrap_or(0) * 1024;
        let avail: u64 = p[3].parse().unwrap_or(0) * 1024;
        let used = total.saturating_sub(avail);
        let pct = if total > 0 { used as f64 / total as f64 * 100.0 } else { 0.0 };
        Ok(DiskInfo { total_space: total, available_space: avail, used_space: used, percent_used: pct })
    }

    #[tauri::command]
    pub fn get_memory_info() -> Result<MemoryInfo, String> {
        let out = std::process::Command::new("vm_stat").output().map_err(|e| e.to_string())?;
        let s = String::from_utf8_lossy(&out.stdout);
        let (mut total, mut free, mut wired, mut compressed) = (0u64, 0u64, 0u64, 0u64);
        for line in s.lines() {
            let line = line.trim();
            if let Some(v) = line.split(':').nth(1) {
                let val = v.trim().trim_end_matches('.').parse::<u64>().unwrap_or(0) * 4096;
                if line.starts_with("Pages total:") { total = val; }
                else if line.starts_with("Pages free:") { free = val; }
                else if line.starts_with("Pages wired") { wired = val; }
                else if line.starts_with("Pages compressed:") { compressed = val; }
            }
        }
        Ok(MemoryInfo { total, used: total.saturating_sub(free), free, wired, compressed })
    }

    fn make_entry(entry: &walkdir::DirEntry) -> Option<FileEntry> {
        let ep = entry.path();
        let path_str = ep.to_string_lossy().to_string();
        if protected::is_protected(&path_str) { return None; }
        let meta = entry.metadata().ok()?;
        let size = meta.len();
        let modified = meta.modified().ok()
            .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
            .map(|d| d.as_secs() as i64);
        let created = meta.created().ok()
            .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
            .map(|d| d.as_secs() as i64);
        let is_dir = meta.is_dir();
        let name = ep.file_name().map(|n| n.to_string_lossy().to_string()).unwrap_or_default();
        let file_type = if is_dir {
            "directory".to_string()
        } else {
            ep.extension().map(|e| e.to_string_lossy().to_string()).unwrap_or_else(|| "unknown".to_string())
        };
        Some(FileEntry { path: path_str, name, size, is_dir, modified, created, file_type })
    }

    #[tauri::command]
    pub fn scan_caches(path: String) -> Result<ScanResult, String> {
        protected::validate(&path)?;
        let cache_markers = ["Caches", "Cache", "tmp", "temp"];
        let cache_exts    = ["cache", "log", "tmp", "temp"];
        let mut files = Vec::new();
        let (mut total_size, mut total_files) = (0u64, 0u64);
        for entry in WalkDir::new(&path).max_depth(6).into_iter().filter_map(|e| e.ok()) {
            let name = entry.file_name().to_string_lossy().to_string();
            if entry.file_type().is_dir() && cache_markers.contains(&name.as_str()) {
                if let Some(fe) = make_entry(&entry) {
                    total_size += fe.size; total_files += 1; files.push(fe);
                }
            } else if !entry.file_type().is_dir() {
                if cache_exts.iter().any(|e| name.ends_with(e)) {
                    if let Some(fe) = make_entry(&entry) {
                        total_size += fe.size; total_files += 1; files.push(fe);
                    }
                }
            }
        }
        Ok(ScanResult { scan_type: "caches".into(), total_files, total_size, files, scan_path: path, scanned_at: chrono::Utc::now().timestamp() })
    }

    #[tauri::command]
    pub fn scan_logs(path: String) -> Result<ScanResult, String> {
        protected::validate(&path)?;
        let mut files = Vec::new();
        let (mut total_size, mut total_files) = (0u64, 0u64);
        for entry in WalkDir::new(&path).max_depth(5).into_iter().filter_map(|e| e.ok()) {
            if entry.file_type().is_dir() { continue; }
            let name = entry.file_name().to_string_lossy().to_lowercase();
            if name.ends_with(".log") || name.ends_with(".logs") {
                if let Some(fe) = make_entry(&entry) {
                    total_size += fe.size; total_files += 1; files.push(fe);
                }
            }
        }
        Ok(ScanResult { scan_type: "logs".into(), total_files, total_size, files, scan_path: path, scanned_at: chrono::Utc::now().timestamp() })
    }

    #[tauri::command]
    pub fn scan_trash() -> Result<ScanResult, String> {
        let trash = dirs::home_dir()
            .map(|h| h.join(".Trash"))
            .ok_or("Cannot find home dir")?;
        let trash_str = trash.to_string_lossy().to_string();
        if !trash.exists() { return Err(format!("Trash not found: {trash_str}")); }
        let mut files = Vec::new();
        let (mut total_size, mut total_files) = (0u64, 0u64);
        for entry in WalkDir::new(&trash).max_depth(1).into_iter().filter_map(|e| e.ok()) {
            if entry.path() == trash { continue; }
            if let Some(fe) = make_entry(&entry) {
                total_size += fe.size; total_files += 1; files.push(fe);
            }
        }
        Ok(ScanResult { scan_type: "trash".into(), total_files, total_size, files, scan_path: trash_str, scanned_at: chrono::Utc::now().timestamp() })
    }

    #[tauri::command]
    pub fn scan_downloads() -> Result<ScanResult, String> {
        let dl = dirs::download_dir().ok_or("Cannot find Downloads")?;
        let dl_str = dl.to_string_lossy().to_string();
        if !dl.exists() { return Err(format!("Downloads not found: {dl_str}")); }
        let cutoff = chrono::Utc::now().timestamp() - (90 * 24 * 60 * 60);
        let mut files = Vec::new();
        let (mut total_size, mut total_files) = (0u64, 0u64);
        for entry in WalkDir::new(&dl).max_depth(1).into_iter().filter_map(|e| e.ok()) {
            if entry.path() == dl { continue; }
            if let Some(fe) = make_entry(&entry) {
                if fe.modified.map_or(false, |m| m < cutoff) {
                    total_size += fe.size; total_files += 1; files.push(fe);
                }
            }
        }
        Ok(ScanResult { scan_type: "old_downloads".into(), total_files, total_size, files, scan_path: dl_str, scanned_at: chrono::Utc::now().timestamp() })
    }

    #[tauri::command]
    pub fn delete_files(paths: Vec<String>, confirmation: String) -> Result<DeleteResult, String> {
        if confirmation != "CLEAN" {
            return Err("Type CLEAN to confirm deletion".into());
        }
        let (mut deleted_files, mut deleted_size) = (0u64, 0u64);
        let mut errors = Vec::new();
        for path in paths {
            if protected::is_protected(&path) { errors.push(format!("Protected: {path}")); continue; }
            let pb = PathBuf::from(&path);
            if !pb.exists() { errors.push(format!("Not found: {path}")); continue; }
            let size = fs::metadata(&pb).map(|m| m.len()).unwrap_or(0);
            let r = if pb.is_dir() { fs::remove_dir_all(&pb) } else { fs::remove_file(&pb) };
            match r {
                Ok(_) => { deleted_files += 1; deleted_size += size; }
                Err(e) => { errors.push(format!("{path}: {e}")); }
            }
        }
        Ok(DeleteResult { deleted_files, deleted_size, errors })
    }

    #[tauri::command]
    pub fn empty_trash() -> Result<DeleteResult, String> {
        let trash = dirs::home_dir()
            .map(|h| h.join(".Trash"))
            .ok_or("Cannot find home dir")?;
        if !trash.exists() { return Err("Trash not found".into()); }
        let (mut deleted_files, mut deleted_size) = (0u64, 0u64);
        let mut errors = Vec::new();
        for entry in WalkDir::new(&trash).max_depth(1).into_iter().filter_map(|e| e.ok()) {
            if entry.path() == trash { continue; }
            let path_str = entry.path().to_string_lossy().to_string();
            let size = fs::metadata(entry.path()).map(|m| m.len()).unwrap_or(0);
            let r = if entry.path().is_dir() { fs::remove_dir_all(entry.path()) } else { fs::remove_file(entry.path()) };
            match r {
                Ok(_) => { deleted_files += 1; deleted_size += size; }
                Err(e) => { errors.push(format!("{path_str}: {e}")); }
            }
        }
        Ok(DeleteResult { deleted_files, deleted_size, errors })
    }

    #[tauri::command]
    pub fn get_home_path() -> Result<String, String> {
        dirs::home_dir()
            .map(|p| p.to_string_lossy().to_string())
            .ok_or("Cannot find home dir".into())
    }

    #[tauri::command]
    pub fn get_downloads_path() -> Result<String, String> {
        dirs::download_dir()
            .map(|p| p.to_string_lossy().to_string())
            .ok_or("Cannot find downloads dir".into())
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            let quit = MenuItem::with_id(app, "quit", "Quit Cleanify", true, None::<&str>)?;
            let show = MenuItem::with_id(app, "show", "Show Window", true, None::<&str>)?;
            let scan = MenuItem::with_id(app, "scan", "Scan Now", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show, &scan, &quit])?;
            let _tray = TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "quit" => app.exit(0),
                    "show" => {
                        if let Some(w) = app.get_webview_window("main") {
                            let _ = w.show();
                            let _ = w.set_focus();
                        }
                    }
                    "scan" => {
                        if let Some(w) = app.get_webview_window("main") {
                            let _ = w.emit("trigger-scan", ());
                        }
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(w) = app.get_webview_window("main") {
                            let _ = w.show();
                            let _ = w.set_focus();
                        }
                    }
                })
                .build(app)?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_disk_info,
            commands::get_memory_info,
            commands::scan_caches,
            commands::scan_logs,
            commands::scan_trash,
            commands::scan_downloads,
            commands::delete_files,
            commands::empty_trash,
            commands::get_home_path,
            commands::get_downloads_path,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
