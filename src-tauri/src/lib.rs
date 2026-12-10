use futures_util::StreamExt;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::path::{Path, PathBuf};
use tauri::{AppHandle, Emitter};
use tokio::io::AsyncWriteExt;

const WALLHAVEN_API: &str = "https://wallhaven.cc/api/v1";
const GITHUB_REPO: &str = "xnors32/wallhubs";

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct SearchQuery {
    query: Option<String>,
    #[serde(default)]
    providers: Vec<String>,
    category: Option<String>,
    sort: Option<String>,
    aspect: Option<String>,
    #[serde(default)]
    min_width: Option<u32>,
    #[serde(default)]
    purity: Option<Vec<String>>,
    api_key: Option<String>,
    page: Option<u32>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct Wallpaper {
    id: String,
    provider_id: String,
    title: String,
    description: Option<String>,
    thumbnail_url: String,
    preview_url: String,
    original_url: String,
    width: u32,
    height: u32,
    file_size: u64,
    file_type: String,
    author_name: String,
    source_url: String,
    colors: Vec<String>,
    tags: Vec<String>,
    category: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct SearchResponse {
    items: Vec<Wallpaper>,
    page: u32,
    has_more: bool,
    total: u64,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct ProviderInfo {
    id: &'static str,
    name: &'static str,
    enabled: bool,
    implemented: bool,
}

fn capitalize(value: &str) -> String {
    let mut chars = value.chars();
    match chars.next() {
        Some(first) => first.to_uppercase().collect::<String>() + chars.as_str(),
        None => String::new(),
    }
}

fn parse_resolution(value: &Value) -> (u32, u32) {
    value
        .as_str()
        .and_then(|raw| raw.split_once('x'))
        .and_then(|(width, height)| {
            Some((width.parse::<u32>().ok()?, height.parse::<u32>().ok()?))
        })
        .unwrap_or((1920, 1080))
}

fn to_wallpaper(value: &Value) -> Option<Wallpaper> {
    let id = value["id"].as_str()?.to_string();
    let (width, height) = parse_resolution(&value["resolution"]);
    let original = value["path"].as_str()?.to_string();
    let thumbs = &value["thumbs"];

    let thumbnail = thumbs["large"]
        .as_str()
        .or_else(|| thumbs["original"].as_str())
        .unwrap_or(&original)
        .to_string();
    let preview = thumbs["original"].as_str().unwrap_or(&original).to_string();

    let colors = value["colors"]
        .as_array()
        .map(|entries| {
            entries
                .iter()
                .filter_map(|entry| entry.as_str().map(str::to_string))
                .collect::<Vec<_>>()
        })
        .unwrap_or_default();

    let tags = value["tags"]
        .as_array()
        .map(|entries| {
            entries
                .iter()
                .filter_map(|entry| entry["name"].as_str().map(str::to_string))
                .collect::<Vec<_>>()
        })
        .unwrap_or_default();

    let title = tags
        .first()
        .map(|tag| capitalize(tag))
        .unwrap_or_else(|| format!("Wallhaven {}", id.to_uppercase()));

    let category = value["category"].as_str().unwrap_or("general").to_string();
    let author = value["uploader"]["username"]
        .as_str()
        .unwrap_or("Unknown artist")
        .to_string();

    Some(Wallpaper {
        id: id.clone(),
        provider_id: "wallhaven".to_string(),
        title,
        description: None,
        thumbnail_url: thumbnail,
        preview_url: preview,
        original_url: original,
        width,
        height,
        file_size: value["file_size"].as_u64().unwrap_or(0),
        file_type: value["file_type"]
            .as_str()
            .unwrap_or("image/jpeg")
            .trim_start_matches("image/")
            .to_string(),
        author_name: author,
        source_url: value["url"]
            .as_str()
            .map(str::to_string)
            .unwrap_or_else(|| format!("https://wallhaven.cc/w/{id}")),
        colors,
        tags: tags.clone(),
        category,
    })
}

fn client() -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .user_agent("Wallflow/0.1 (+https://github.com/wallflow)")
        .timeout(std::time::Duration::from_secs(20))
        .build()
        .map_err(|error| error.to_string())
}

fn with_api_key(request: reqwest::RequestBuilder, api_key: Option<&str>) -> reqwest::RequestBuilder {
    let key = api_key
        .map(str::trim)
        .filter(|key| !key.is_empty())
        .map(str::to_string)
        .or_else(|| {
            std::env::var("WALLHAVEN_API_KEY")
                .ok()
                .filter(|key| !key.trim().is_empty())
        });

    match key {
        Some(key) => request.query(&[("apikey", key)]),
        None => request,
    }
}

/// Wallhaven uses a three-bit purity mask: SFW=100, Sketchy=010, NSFW=001.
fn wallhaven_purity(values: Option<&[String]>) -> String {
    let Some(values) = values else {
        return "100".to_string();
    };
    if values.is_empty() {
        return "100".to_string();
    }

    let has = |name: &str| values.iter().any(|value| value.eq_ignore_ascii_case(name));
    let mut mask = String::with_capacity(3);
    mask.push(if has("sfw") { '1' } else { '0' });
    mask.push(if has("sketchy") { '1' } else { '0' });
    mask.push(if has("nsfw") { '1' } else { '0' });

    if mask == "000" {
        "100".to_string()
    } else {
        mask
    }
}

fn at_least_for(width: u32) -> String {
    let height = ((width as f64) * 9.0 / 16.0).round() as u32;
    format!("{width}x{}", height.max(1))
}

#[tauri::command]
async fn search_wallpapers(query: SearchQuery) -> Result<SearchResponse, String> {
    // Wallhaven is the only provider. The `providers` field is kept for
    // forward-compatibility with older clients.
    let _ = &query.providers;
    search_impl(&query).await
}

async fn search_impl(query: &SearchQuery) -> Result<SearchResponse, String> {
    let page = query.page.unwrap_or(1).max(1);
    let sorting = match query.sort.as_deref().unwrap_or("relevance") {
        "latest" => "date_added",
        "popular" => "favorites",
        "random" => "random",
        "top" => "toplist",
        _ => "relevance",
    };

    // Wallhaven only has general/anime/people categories. Moods (nature,
    // minimal, space…) become search terms on top of the general category.
    let (categories, mood_term) = match query.category.as_deref() {
        Some("anime") => ("010", None),
        Some("people") => ("001", None),
        Some("gaming") => ("111", Some("gaming")),
        Some("nature") => ("111", Some("nature")),
        Some("minimal") => ("111", Some("minimal")),
        Some("abstract") => ("111", Some("abstract")),
        Some("architecture") => ("111", Some("architecture")),
        Some("photography") => ("111", Some("photography")),
        Some("space") => ("111", Some("space")),
        _ => ("111", None),
    };

    let mut request = client()?
        .get(format!("{WALLHAVEN_API}/search"))
        .query(&[
            ("page", page.to_string()),
            (
                "purity",
                wallhaven_purity(query.purity.as_deref()),
            ),
            ("sorting", sorting.to_string()),
            ("categories", categories.to_string()),
        ]);

    if sorting == "toplist" {
        request = request.query(&[("topRange", "1M".to_string())]);
    }

    let mut terms: Vec<String> = Vec::new();
    if let Some(term) = query
        .query
        .as_deref()
        .map(str::trim)
        .filter(|term| !term.is_empty())
    {
        terms.push(term.to_string());
    }
    if let Some(mood) = mood_term {
        terms.push(mood.to_string());
    }
    if !terms.is_empty() {
        request = request.query(&[("q", terms.join(" "))]);
    }

    if let Some(aspect) = query
        .aspect
        .as_deref()
        .map(str::trim)
        .filter(|aspect| !aspect.is_empty())
    {
        request = request.query(&[("ratios", aspect.replace(':', "x"))]);
    }

    if let Some(min_width) = query.min_width {
        request = request.query(&[("atleast", at_least_for(min_width))]);
    }

    let response = with_api_key(request, query.api_key.as_deref())
        .send()
        .await
        .map_err(|error| error.to_string())?;

    if !response.status().is_success() {
        return Err(format!("Wallhaven returned HTTP {}", response.status()));
    }

    let payload: Value = response.json().await.map_err(|error| error.to_string())?;

    let items = payload["data"]
        .as_array()
        .map(|entries| {
            entries
                .iter()
                .filter_map(to_wallpaper)
                .collect::<Vec<_>>()
        })
        .unwrap_or_default();

    let current = payload["meta"]["current_page"]
        .as_u64()
        .unwrap_or(page as u64) as u32;
    let last = payload["meta"]["last_page"]
        .as_u64()
        .unwrap_or(current as u64) as u32;
    let total = payload["meta"]["total"]
        .as_u64()
        .unwrap_or(items.len() as u64);

    Ok(SearchResponse {
        items,
        page: current,
        has_more: current < last,
        total,
    })
}

#[tauri::command]
async fn get_featured_wallpapers() -> Result<Vec<Wallpaper>, String> {
    let query = SearchQuery {
        query: None,
        providers: vec!["wallhaven".to_string()],
        category: None,
        sort: Some("top".to_string()),
        aspect: None,
        min_width: Some(1920),
        purity: Some(vec!["sfw".to_string()]),
        api_key: None,
        page: Some(1),
    };

    let response = search_impl(&query).await?;
    Ok(response.items)
}

#[tauri::command]
async fn get_wallpaper_details(
    provider_id: String,
    wallpaper_id: String,
) -> Result<Wallpaper, String> {
    if provider_id != "wallhaven" {
        return Err("Native details are only wired for Wallhaven".to_string());
    }

    let request = client()?.get(format!("{WALLHAVEN_API}/w/{wallpaper_id}"));
    let response = with_api_key(request, None)
        .send()
        .await
        .map_err(|error| error.to_string())?;

    if !response.status().is_success() {
        return Err(format!("Wallhaven returned HTTP {}", response.status()));
    }

    let payload: Value = response.json().await.map_err(|error| error.to_string())?;
    to_wallpaper(&payload["data"]).ok_or_else(|| "Wallpaper not found".to_string())
}

#[tauri::command]
fn get_available_providers() -> Vec<ProviderInfo> {
    vec![ProviderInfo {
        id: "wallhaven",
        name: "Wallhaven",
        enabled: true,
        implemented: true,
    }]
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct DownloadProgress {
    id: String,
    downloaded_bytes: u64,
    total_bytes: u64,
    speed: u64,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct DownloadCompleted {
    id: String,
    path: String,
    bytes: u64,
}

fn sanitize_file_name(name: &str) -> String {
    let base = Path::new(name)
        .file_name()
        .and_then(|value| value.to_str())
        .unwrap_or("wallpaper.jpg");

    let cleaned: String = base
        .chars()
        .map(|character| {
            if character.is_ascii_alphanumeric()
                || matches!(character, '-' | '_' | '.' | ' ')
            {
                character
            } else {
                '_'
            }
        })
        .collect();

    let trimmed = cleaned.trim();
    if trimmed.is_empty() {
        "wallpaper.jpg".to_string()
    } else {
        trimmed.to_string()
    }
}

fn unique_target(directory: &Path, file_name: &str) -> PathBuf {
    let candidate = directory.join(file_name);
    if !candidate.exists() {
        return candidate;
    }

    let path = Path::new(file_name);
    let stem = path
        .file_stem()
        .and_then(|value| value.to_str())
        .unwrap_or("wallpaper");
    let extension = path
        .extension()
        .and_then(|value| value.to_str())
        .unwrap_or("jpg");

    for index in 1..10_000 {
        let next = directory.join(format!("{stem} ({index}).{extension}"));
        if !next.exists() {
            return next;
        }
    }

    candidate
}

#[tauri::command]
async fn download_wallpaper(
    app: AppHandle,
    id: String,
    url: String,
    file_name: String,
    download_dir: String,
    duplicate_handling: Option<String>,
) -> Result<String, String> {
    let directory = PathBuf::from(&download_dir);
    std::fs::create_dir_all(&directory)
        .map_err(|error| format!("Could not create download folder: {error}"))?;

    let safe_name = sanitize_file_name(&file_name);
    let handling = duplicate_handling.unwrap_or_else(|| "rename".to_string());

    let target = match handling.as_str() {
        "skip" => {
            let candidate = directory.join(&safe_name);
            if candidate.exists() {
                return Ok(candidate.to_string_lossy().to_string());
            }
            candidate
        }
        "overwrite" => directory.join(&safe_name),
        _ => unique_target(&directory, &safe_name),
    };

    let response = client()?
        .get(&url)
        .send()
        .await
        .map_err(|error| format!("Download request failed: {error}"))?;

    if !response.status().is_success() {
        return Err(format!("Image host returned HTTP {}", response.status()));
    }

    let total = response.content_length().unwrap_or(0);
    let mut file = tokio::fs::File::create(&target)
        .await
        .map_err(|error| format!("Could not create file: {error}"))?;

    let mut stream = response.bytes_stream();
    let mut downloaded: u64 = 0;
    let mut last_emit: u64 = 0;
    let started = std::time::Instant::now();

    app.emit(
        "download:progress",
        DownloadProgress {
            id: id.clone(),
            downloaded_bytes: 0,
            total_bytes: total,
            speed: 0,
        },
    )
    .ok();

    while let Some(chunk) = stream.next().await {
        let chunk = chunk.map_err(|error| format!("Transfer interrupted: {error}"))?;
        file.write_all(&chunk)
            .await
            .map_err(|error| format!("Could not write file: {error}"))?;
        downloaded += chunk.len() as u64;

        if downloaded - last_emit >= 262_144 || downloaded == total {
            last_emit = downloaded;
            let seconds = started.elapsed().as_secs_f64().max(0.001);
            app.emit(
                "download:progress",
                DownloadProgress {
                    id: id.clone(),
                    downloaded_bytes: downloaded,
                    total_bytes: total.max(downloaded),
                    speed: (downloaded as f64 / seconds) as u64,
                },
            )
            .ok();
        }
    }

    file.flush()
        .await
        .map_err(|error| format!("Could not flush file: {error}"))?;
    drop(file);

    let path = target.to_string_lossy().to_string();
    app.emit(
        "download:completed",
        DownloadCompleted {
            id,
            path: path.clone(),
            bytes: downloaded,
        },
    )
    .ok();

    Ok(path)
}

// ── Update checker ──────────────────────────────────────────────────────────

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateInfo {
    pub available: bool,
    pub current_version: String,
    pub latest_version: String,
    pub release_url: String,
    pub release_notes: String,
    pub published_at: String,
}

fn current_version() -> String {
    // tauri-build injects CARGO_PKG_VERSION which matches tauri.conf.json
    env!("CARGO_PKG_VERSION").to_string()
}

/// Strip a leading "v" so "v0.2.0" == "0.2.0".
fn strip_v(tag: &str) -> &str {
    tag.strip_prefix('v').unwrap_or(tag)
}

/// Returns true when `latest` is strictly newer than `current`.
/// Compares semver numerically (major.minor.patch). Falls back to string
/// inequality so a non-semver tag still triggers an update notice.
fn is_newer(current: &str, latest: &str) -> bool {
    let parse = |s: &str| -> Option<(u64, u64, u64)> {
        let mut parts = s.splitn(3, '.');
        Some((
            parts.next()?.parse().ok()?,
            parts.next()?.parse().ok()?,
            parts.next()?.split('-').next()?.parse().ok()?,
        ))
    };

    match (parse(strip_v(current)), parse(strip_v(latest))) {
        (Some(c), Some(l)) => l > c,
        _ => strip_v(latest) != strip_v(current),
    }
}

#[tauri::command]
async fn check_update() -> Result<UpdateInfo, String> {
    let url = format!("https://api.github.com/repos/{GITHUB_REPO}/releases/latest");
    let response = client()?
        .get(&url)
        .header("Accept", "application/vnd.github+json")
        .header("X-GitHub-Api-Version", "2022-11-28")
        .send()
        .await
        .map_err(|e| format!("Network error: {e}"))?;

    if response.status() == 404 {
        // No release published yet
        let current = current_version();
        return Ok(UpdateInfo {
            available: false,
            current_version: current.clone(),
            latest_version: current,
            release_url: format!("https://github.com/{GITHUB_REPO}/releases"),
            release_notes: String::new(),
            published_at: String::new(),
        });
    }

    if !response.status().is_success() {
        return Err(format!("GitHub API returned HTTP {}", response.status()));
    }

    let payload: Value = response.json().await.map_err(|e| e.to_string())?;

    let tag = payload["tag_name"]
        .as_str()
        .unwrap_or("0.0.0")
        .to_string();
    let release_url = payload["html_url"]
        .as_str()
        .unwrap_or(&format!("https://github.com/{GITHUB_REPO}/releases"))
        .to_string();
    let release_notes = payload["body"].as_str().unwrap_or("").to_string();
    let published_at = payload["published_at"].as_str().unwrap_or("").to_string();
    let current = current_version();
    let available = is_newer(&current, &tag);

    Ok(UpdateInfo {
        available,
        current_version: current,
        latest_version: strip_v(&tag).to_string(),
        release_url,
        release_notes,
        published_at,
    })
}

// ── Open download directory ──────────────────────────────────────────────────

#[tauri::command]
fn open_download_directory(path: String) -> Result<(), String> {
    if !Path::new(&path).exists() {
        std::fs::create_dir_all(&path)
            .map_err(|error| format!("Could not create download folder: {error}"))?;
    }

    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("explorer")
            .arg(&path)
            .spawn()
            .map_err(|error| error.to_string())?;
    }

    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .arg(&path)
            .spawn()
            .map_err(|error| error.to_string())?;
    }

    #[cfg(all(unix, not(target_os = "macos")))]
    {
        std::process::Command::new("xdg-open")
            .arg(&path)
            .spawn()
            .map_err(|error| error.to_string())?;
    }

    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            search_wallpapers,
            get_featured_wallpapers,
            get_wallpaper_details,
            get_available_providers,
            download_wallpaper,
            open_download_directory,
            check_update
        ])
        .run(tauri::generate_context!())
        .expect("error while running Wallflow");
}
