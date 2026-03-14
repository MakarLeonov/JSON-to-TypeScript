import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import monacoEditorPlugin from "vite-plugin-monaco-editor";

const monacoPlugin = (monacoEditorPlugin as any).default ?? monacoEditorPlugin;

export default defineConfig({
  base: "/JSON-to-TypeScript/",
  plugins: [
    vue(),
    monacoPlugin({
      languageWorkers: ["json", "typescript", "editorWorkerService"],
    }),
  ],
});
