import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { invoke } from "@tauri-apps/api/core";
import { App } from "@/app/App";
import { Providers } from "@/app/providers";
import { defaultDownloadDir, isWindowsPlatform } from "@/lib/mock-data";
import { isTauriRuntime } from "@/services/api";
import { useSettingsStore } from "@/stores/use-settings-store";
import "@/styles/globals.css";

async function resolvePlatformDefaults() {
  if (!isTauriRuntime || isWindowsPlatform()) return;

  try {
    const resolved = await invoke<string>("default_download_dir");
    useSettingsStore.getState().adoptPlatformDefaultDownloadDir(resolved);
  } catch (error) {
    console.warn("[wallflow] default_download_dir failed", error);
  }
}

function render() {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <Providers>
        <HashRouter>
          <App />
        </HashRouter>
      </Providers>
    </StrictMode>,
  );
}

void resolvePlatformDefaults().finally(render);
