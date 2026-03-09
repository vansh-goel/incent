use serde::{Serialize, Deserialize};
use tauri::Manager;

#[derive(Serialize, Deserialize)]
pub struct JournalEntry {
    pub date: String,
}

#[tauri::command]
async fn get_journal_entry_dates() -> Result<Vec<JournalEntry>, String> {
    Ok(vec![])
}

#[tauri::command]
async fn save_journal_entry(id: String, date: String, content: String, timestamp: String) -> Result<(), String> {
    println!("Saving entry [{}]: {} - content length: {}", timestamp, date, content.len());
    Ok(())
}

#[tauri::command]
async fn get_db_path(app: tauri::AppHandle) -> Result<String, String> {
    app.path().app_data_dir()
        .map(|p| p.to_string_lossy().to_string())
        .map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::default().build())
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            get_journal_entry_dates,
            save_journal_entry,
            get_db_path
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
