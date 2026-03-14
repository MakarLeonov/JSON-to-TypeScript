<template>
  <div class="app">
    <!-- Header -->
    <header class="app-header">
      <div class="header-left">
        <div class="header-text">
          <h1 class="app-title">
            JSON<span class="title-arrow">→</span>TypeScript
          </h1>
          <p class="app-subtitle">Type generator</p>
        </div>
      </div>

      <div class="header-right">
        <!-- Status badge — hidden on very small screens -->
        <div v-if="result.error" class="error-badge hide-xs">
          <span class="error-dot" />
          <span class="error-msg">{{ result.error }}</span>
        </div>
        <div v-else-if="result.typeCount > 0" class="stats-badge hide-xs">
          <span class="stats-dot" />
          <span
            >{{ result.typeCount }} type{{
              result.typeCount !== 1 ? "s" : ""
            }}</span
          >
        </div>

        <button
          class="action-btn"
          :class="{ copied }"
          @click="copyToClipboard"
          :disabled="!!result.error || !result.output"
        >
          <svg
            v-if="!copied"
            xmlns="http://www.w3.org/2000/svg"
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
          </svg>
          <svg
            v-else
            xmlns="http://www.w3.org/2000/svg"
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span class="btn-label">{{ copied ? "Copied!" : "Copy" }}</span>
        </button>

        <button
          class="action-btn hide-sm"
          @click="downloadFile"
          :disabled="!!result.error || !result.output"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          <span class="btn-label">Download</span>
        </button>

        <button class="action-btn hide-sm" @click="shareUrl">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          <span class="btn-label">Share</span>
        </button>

        <!-- Options button — shown when sidebar is hidden (mobile / narrow window) -->
        <button
          v-if="isMobile"
          class="action-btn"
          @click="mobileOptionsOpen = true"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="15" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
          <span class="btn-label">Options</span>
        </button>
      </div>
    </header>

    <!-- Main layout -->
    <div class="main-layout">
      <!-- Sidebar — only rendered when not in mobile mode -->
      <OptionsPanel
        v-if="!isMobile"
        :options="options"
        :open="sidebarOpen"
        @toggle="sidebarOpen = !sidebarOpen"
      />

      <div
        class="editors-wrapper"
        :style="{ flexDirection: isMobile ? 'column' : 'row' }"
      >
        <!-- Tab switcher — only in mobile/narrow mode -->
        <div v-if="isMobile" class="mobile-tabs">
          <button
            :class="['tab-btn', mobileTab === 'json' && 'active']"
            @click="mobileTab = 'json'"
          >
            JSON Input
          </button>
          <button
            :class="['tab-btn', mobileTab === 'ts' && 'active']"
            @click="mobileTab = 'ts'"
          >
            TypeScript
            <span v-if="result.error" class="tab-error-dot" />
            <span v-else-if="result.typeCount > 0" class="tab-count">{{
              result.typeCount
            }}</span>
          </button>
        </div>

        <!-- JSON pane -->
        <div
          :class="[
            'editor-pane',
            isMobile && mobileTab !== 'json' && 'mobile-hidden',
          ]"
        >
          <div class="pane-header">
            <span class="pane-label">JSON Input</span>
            <div class="pane-actions">
              <span v-if="!isMobile" class="drop-hint">Drop .json here</span>
              <button class="upload-btn" @click="triggerFileInput">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                Open file
              </button>
              <input
                ref="fileInputRef"
                type="file"
                accept=".json,application/json"
                style="display: none"
                @change="onFileInputChange"
              />
            </div>
          </div>
          <div class="editor-body">
            <JsonEditor
              ref="jsonEditorRef"
              v-model="jsonInput"
              language="json"
            />
          </div>
        </div>

        <!-- Desktop divider -->
        <div v-if="!isMobile" class="editor-divider">
          <div class="divider-icon">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </div>
        </div>

        <!-- TypeScript pane -->
        <div
          :class="[
            'editor-pane',
            isMobile && mobileTab !== 'ts' && 'mobile-hidden',
          ]"
        >
          <div class="pane-header">
            <span class="pane-label">TypeScript Output</span>
            <span class="pane-hint">Read-only</span>
          </div>
          <div class="editor-body">
            <div v-if="result.error" class="error-overlay">
              <div class="error-card">
                <div class="error-icon">✕</div>
                <div class="error-content">
                  <p class="error-title">Invalid JSON</p>
                  <p class="error-detail">{{ result.error }}</p>
                </div>
              </div>
            </div>
            <TypeOutput v-else :modelValue="result.output" />
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile options drawer -->
    <Transition name="drawer-backdrop">
      <div
        v-if="mobileOptionsOpen"
        class="drawer-backdrop"
        @click="mobileOptionsOpen = false"
      />
    </Transition>
    <Transition name="drawer">
      <div v-if="mobileOptionsOpen" class="mobile-drawer">
        <div class="drawer-header">
          <span class="drawer-title">Options</span>
          <button class="drawer-close" @click="mobileOptionsOpen = false">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div class="drawer-body">
          <!-- Output mode -->
          <div class="option-group">
            <label class="option-label">Output Mode</label>
            <div class="toggle-row">
              <button
                :class="[
                  'toggle-btn',
                  options.outputMode === 'interface' && 'active',
                ]"
                @click="options.outputMode = 'interface'"
              >
                interface
              </button>
              <button
                :class="[
                  'toggle-btn',
                  options.outputMode === 'type' && 'active',
                ]"
                @click="options.outputMode = 'type'"
              >
                type
              </button>
            </div>
          </div>
          <div class="option-group">
            <label class="option-label" for="root-name-m">Root Type Name</label>
            <input
              id="root-name-m"
              v-model="options.rootTypeName"
              class="text-input"
              type="text"
              placeholder="RootObject"
              spellcheck="false"
            />
          </div>
          <div class="option-group">
            <label class="option-label">Tab Size</label>
            <div class="toggle-row">
              <button
                :class="['toggle-btn', options.tabSize === 2 && 'active']"
                @click="options.tabSize = 2"
              >
                2
              </button>
              <button
                :class="['toggle-btn', options.tabSize === 4 && 'active']"
                @click="options.tabSize = 4"
              >
                4
              </button>
            </div>
          </div>
          <div class="option-group">
            <label class="option-label">Key Naming</label>
            <div class="select-group">
              <button
                v-for="conv in namingOptions"
                :key="conv.value"
                :class="[
                  'toggle-btn',
                  options.namingConvention === conv.value && 'active',
                ]"
                @click="options.namingConvention = conv.value"
              >
                {{ conv.label }}
              </button>
            </div>
          </div>
          <div class="option-group">
            <label class="option-label">ISO Date Type</label>
            <div class="toggle-row">
              <button
                :class="[
                  'toggle-btn',
                  options.dateHandling === 'string' && 'active',
                ]"
                @click="options.dateHandling = 'string'"
              >
                string
              </button>
              <button
                :class="[
                  'toggle-btn',
                  options.dateHandling === 'Date' && 'active',
                ]"
                @click="options.dateHandling = 'Date'"
              >
                Date
              </button>
            </div>
          </div>
          <!-- Extra mobile actions -->
          <div class="drawer-actions">
            <button
              class="action-btn full-width"
              @click="
                downloadFile();
                mobileOptionsOpen = false;
              "
              :disabled="!!result.error || !result.output"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download types.ts
            </button>
            <button
              class="action-btn full-width"
              @click="
                shareUrl();
                mobileOptionsOpen = false;
              "
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
              Share URL
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Toast -->
    <Transition name="toast">
      <div v-if="showShareToast" class="toast">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
        URL copied to clipboard
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import * as monaco from "monaco-editor";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import JsonEditor from "./components/JsonEditor.vue";
import OptionsPanel from "./components/OptionsPanel.vue";
import TypeOutput from "./components/TypeOutput.vue";
import { useGenerator } from "./composables/useGenerator";

const MOBILE_BP = 768;
const windowWidth = ref(
  typeof window !== "undefined" ? window.innerWidth : 1200,
);
const isMobile = computed(() => windowWidth.value < MOBILE_BP);
function onResize() {
  windowWidth.value = window.innerWidth;
}
onMounted(() => window.addEventListener("resize", onResize));
onBeforeUnmount(() => window.removeEventListener("resize", onResize));

monaco.editor.defineTheme("json-ts-dark", {
  base: "vs-dark",
  inherit: true,
  rules: [
    { token: "string.key.json", foreground: "7aacdc" },
    { token: "string.value.json", foreground: "8fba7a" },
    { token: "number", foreground: "c9956a" },
    { token: "keyword", foreground: "9d7fce" },
    { token: "type", foreground: "5ba88a" },
    { token: "delimiter", foreground: "5a6370" },
    { token: "string", foreground: "8fba7a" },
    { token: "identifier", foreground: "c8cdd4" },
  ],
  colors: {
    "editor.background": "#111418",
    "editor.foreground": "#c8cdd4",
    "editor.lineHighlightBackground": "#161a1f",
    "editorLineNumber.foreground": "#2e333a",
    "editorLineNumber.activeForeground": "#5a6370",
    "editor.selectionBackground": "#1e3050",
    "editor.inactiveSelectionBackground": "#181e28",
    "editorCursor.foreground": "#4e8ef7",
    "editorBracketMatch.background": "#1e3050",
    "editorBracketMatch.border": "#4e8ef7",
    "scrollbarSlider.background": "#2a2d3244",
    "scrollbarSlider.hoverBackground": "#2a2d32aa",
    "scrollbarSlider.activeBackground": "#2a2d32",
    "editorIndentGuide.background1": "#1e2228",
    "editorIndentGuide.activeBackground1": "#2a2d32",
  },
});

const { jsonInput, options, result } = useGenerator();

const sidebarOpen = ref(true);
const mobileTab = ref<"json" | "ts">("json");
const mobileOptionsOpen = ref(false);
const copied = ref(false);
const showShareToast = ref(false);
const fileInputRef = ref<HTMLInputElement>();
const jsonEditorRef = ref<InstanceType<typeof JsonEditor>>();

const namingOptions = [
  { label: "original", value: "original" as const },
  { label: "camelCase", value: "camelCase" as const },
  { label: "PascalCase", value: "pascalCase" as const },
];

function triggerFileInput() {
  fileInputRef.value?.click();
}

function onFileInputChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    jsonEditorRef.value?.replaceContent(ev.target?.result as string);
  };
  reader.readAsText(file);
  (e.target as HTMLInputElement).value = "";
}

function copyToClipboard() {
  if (!result.value.output) return;
  navigator.clipboard.writeText(result.value.output).then(() => {
    copied.value = true;
    setTimeout(() => (copied.value = false), 2000);
  });
}

function downloadFile() {
  if (!result.value.output) return;
  const blob = new Blob([result.value.output], { type: "text/typescript" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "types.ts";
  a.click();
  URL.revokeObjectURL(url);
}

function shareUrl() {
  navigator.clipboard.writeText(window.location.href).then(() => {
    showShareToast.value = true;
    setTimeout(() => (showShareToast.value = false), 2500);
  });
}
</script>

<style>
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

:root {
  --bg: #111418;
  --bg-panel: #0c0f12;
  --bg-btn: #1a1d21;
  --bg-input: #111418;
  --border: #2a2d32;
  --text: #d4d8de;
  --text-dim: #7a8394;
  --text-muted: #4a5060;
  --accent: #4e8ef7;
  --accent-muted: #1a2a40;
  --accent-green: #4caf7d;
  --error: #e05c5c;
  --error-muted: #1e1414;
}

html,
body,
#app {
  height: 100%;
  overflow: hidden;
}

body {
  background: var(--bg);
  color: var(--text);
  font-family: "Syne", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

/* ---- Visibility helpers ---- */
/* Mobile/desktop switching is JS-driven via isMobile computed (windowWidth < 768).
   Only badge hiding at very small widths still uses CSS. */
.hide-xs {
  display: flex;
}
@media (max-width: 480px) {
  .hide-xs {
    display: none !important;
  }
}
/* hide-sm: Download/Share buttons hidden on mobile — JS handles sidebar/tabs */
.hide-sm {
  display: flex;
}
@media (max-width: 768px) {
  .hide-sm {
    display: none !important;
  }
}

/* ---- App ---- */
.app {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* ---- Header ---- */
.app-header {
  height: 50px;
  flex-shrink: 0;
  background: var(--bg-panel);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px 0 14px;
  gap: 8px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.header-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.app-title {
  font-family: "Syne", sans-serif;
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: -0.01em;
  line-height: 1;
  white-space: nowrap;
}

.title-arrow {
  color: var(--text-muted);
}

.app-subtitle {
  font-size: 10px;
  color: var(--text-muted);
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.stats-badge {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border: 1px solid #2e3d2e;
  border-radius: 4px;
  font-size: 11px;
  color: var(--accent-green);
  font-family: "JetBrains Mono", monospace;
  white-space: nowrap;
}

.stats-dot {
  width: 5px;
  height: 5px;
  background: var(--accent-green);
  border-radius: 50%;
  flex-shrink: 0;
}

.error-badge {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border: 1px solid #3d2424;
  border-radius: 4px;
  font-size: 11px;
  color: var(--error);
  max-width: 260px;
  overflow: hidden;
}

.error-dot {
  width: 5px;
  height: 5px;
  background: var(--error);
  border-radius: 50%;
  flex-shrink: 0;
}

.error-msg {
  font-family: "JetBrains Mono", monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  background: transparent;
  border: 1px solid var(--border);
  border-radius: 5px;
  color: var(--text-dim);
  font-family: "Syne", sans-serif;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition:
    border-color 0.15s,
    color 0.15s;
  white-space: nowrap;
}

.action-btn:hover:not(:disabled) {
  border-color: var(--accent);
  color: var(--text);
}

.action-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
.action-btn.copied {
  border-color: var(--accent-green);
  color: var(--accent-green);
}
.action-btn.full-width {
  width: 100%;
  justify-content: center;
  padding: 9px;
  font-size: 13px;
}

/* ---- Main layout ---- */
.main-layout {
  flex: 1;
  display: flex;
  overflow: hidden;
  min-height: 0;
}

.editors-wrapper {
  flex: 1;
  display: flex;
  overflow: hidden;
  min-width: 0;
  /* flex-direction set via :style binding in template (isMobile ? column : row) */
}

/* ---- Mobile tabs ---- */
.mobile-tabs {
  height: 40px;
  flex-shrink: 0;
  background: var(--bg-panel);
  border-bottom: 1px solid var(--border);
  display: flex;
}

.tab-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  color: var(--text-muted);
  font-family: "Syne", sans-serif;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition:
    color 0.15s,
    border-color 0.15s;
  letter-spacing: 0.04em;
}

.tab-btn.active {
  color: var(--text);
  border-bottom-color: var(--accent);
}

.tab-count {
  background: var(--accent-muted);
  color: #90b8f0;
  font-size: 10px;
  font-family: "JetBrains Mono", monospace;
  padding: 1px 5px;
  border-radius: 10px;
}

.tab-error-dot {
  width: 6px;
  height: 6px;
  background: var(--error);
  border-radius: 50%;
}

/* ---- Editor panes ---- */
.editor-pane {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

/* On mobile, hide the inactive pane */
@media (max-width: 768px) {
  .editor-pane.mobile-hidden {
    display: none;
  }
}

.pane-header {
  height: 34px;
  flex-shrink: 0;
  background: var(--bg-panel);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 14px;
}

.pane-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.pane-hint {
  font-size: 10px;
  color: var(--text-muted);
  font-family: "JetBrains Mono", monospace;
  opacity: 0.5;
}

.pane-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.drop-hint {
  font-size: 10px;
  font-family: "JetBrains Mono", monospace;
  color: var(--text-muted);
  border: 1px dashed var(--border);
  border-radius: 3px;
  padding: 2px 7px;
}

.upload-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  background: transparent;
  border: 1px solid var(--border);
  border-radius: 4px;
  color: var(--text-dim);
  font-family: "Syne", sans-serif;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition:
    border-color 0.15s,
    color 0.15s;
  white-space: nowrap;
}

.upload-btn:hover {
  border-color: var(--accent);
  color: var(--text);
}

.editor-body {
  flex: 1;
  position: relative;
  overflow: hidden;
}

/* ---- Desktop divider ---- */
.editor-divider {
  width: 1px;
  background: var(--border);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.divider-icon {
  position: absolute;
  width: 26px;
  height: 26px;
  background: var(--bg-panel);
  border: 1px solid var(--border);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  z-index: 10;
}

/* ---- Error overlay ---- */
.error-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg);
  z-index: 5;
  padding: 20px;
}

.error-card {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  background: var(--error-muted);
  border: 1px solid #3d2424;
  border-radius: 8px;
  padding: 18px 22px;
  max-width: 420px;
  width: 100%;
}

.error-icon {
  font-size: 15px;
  color: var(--error);
  flex-shrink: 0;
  font-weight: 700;
  line-height: 1.6;
}

.error-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--error);
  margin-bottom: 5px;
}

.error-detail {
  font-family: "JetBrains Mono", monospace;
  font-size: 11px;
  color: #c08080;
  line-height: 1.6;
  word-break: break-word;
}

/* ---- Mobile drawer ---- */
.drawer-backdrop {
  position: fixed;
  inset: 0;
  background: #00000066;
  z-index: 200;
}

.mobile-drawer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--bg-panel);
  border-top: 1px solid var(--border);
  border-radius: 14px 14px 0 0;
  z-index: 201;
  max-height: 88vh;
  display: flex;
  flex-direction: column;
}

.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px 12px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.drawer-title {
  font-family: "Syne", sans-serif;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.drawer-close {
  background: transparent;
  border: 1px solid var(--border);
  border-radius: 4px;
  color: var(--text-muted);
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition:
    border-color 0.15s,
    color 0.15s;
}

.drawer-close:hover {
  border-color: var(--accent);
  color: var(--text);
}

.drawer-body {
  overflow-y: auto;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 22px;
  -webkit-overflow-scrolling: touch;
  padding-bottom: max(18px, env(safe-area-inset-bottom));
}

.drawer-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 4px;
  border-top: 1px solid var(--border);
}

/* Drawer option styles (mirrors OptionsPanel but bigger touch targets) */
.drawer-body .option-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.drawer-body .option-label {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}
.drawer-body .toggle-row,
.drawer-body .select-group {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.drawer-body .toggle-btn {
  flex: 1;
  padding: 9px 10px;
  background: var(--bg-btn);
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--text-dim);
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
  text-align: center;
}
.drawer-body .toggle-btn:hover {
  border-color: var(--accent);
  color: var(--text);
}
.drawer-body .toggle-btn.active {
  background: var(--accent-muted);
  border-color: #3a5e8a;
  color: #90b8f0;
}
.drawer-body .text-input {
  width: 100%;
  padding: 9px 10px;
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--text);
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  outline: none;
  transition: border-color 0.15s;
}
.drawer-body .text-input:focus {
  border-color: #3a5e8a;
}

/* Drawer transitions */
.drawer-backdrop-enter-active,
.drawer-backdrop-leave-active {
  transition: opacity 0.2s ease;
}
.drawer-backdrop-enter-from,
.drawer-backdrop-leave-to {
  opacity: 0;
}

.drawer-enter-active,
.drawer-leave-active {
  transition: transform 0.25s ease;
}
.drawer-enter-from,
.drawer-leave-to {
  transform: translateY(100%);
}

/* ---- Toast ---- */
.toast {
  position: fixed;
  bottom: 20px;
  right: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 14px;
  background: var(--bg-panel);
  border: 1px solid var(--border);
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-dim);
  z-index: 9999;
  box-shadow: 0 4px 16px #00000066;
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.2s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

/* ---- Scrollbar ---- */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: #2a2d32;
  border-radius: 3px;
}
::-webkit-scrollbar-thumb:hover {
  background: #3a3d42;
}
</style>
