<template>
  <div
    ref="containerRef"
    class="editor-container"
    @dragover.prevent
    @drop.prevent="onDrop"
  />
</template>

<script setup lang="ts">
import * as monaco from "monaco-editor";
import { onBeforeUnmount, onMounted, ref } from "vue";

const props = defineProps<{
  modelValue: string;
  language: "json" | "typescript";
  readOnly?: boolean;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const containerRef = ref<HTMLElement>();
let editor: monaco.editor.IStandaloneCodeEditor | null = null;
// Flag to prevent re-emitting changes we triggered ourselves
let suppressNextEmit = false;

onMounted(() => {
  if (!containerRef.value) return;

  editor = monaco.editor.create(containerRef.value, {
    value: props.modelValue,
    language: props.language,
    readOnly: props.readOnly ?? false,
    theme: "json-ts-dark",
    fontFamily: '"JetBrains Mono", "Fira Code", monospace',
    fontSize: 13,
    lineHeight: 22,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    renderLineHighlight: "gutter",
    overviewRulerLanes: 0,
    hideCursorInOverviewRuler: true,
    scrollbar: {
      vertical: "auto",
      horizontal: "auto",
      verticalScrollbarSize: 6,
      horizontalScrollbarSize: 6,
    },
    padding: { top: 16, bottom: 16 },
    roundedSelection: true,
    cursorBlinking: "smooth",
    cursorSmoothCaretAnimation: "on",
    bracketPairColorization: { enabled: true },
    guides: { indentation: true, bracketPairs: false },
    automaticLayout: true,
    tabSize: 2,
    wordWrap: "off",
    lineNumbers: "on",
    glyphMargin: false,
    folding: true,
    contextmenu: false,
  });

  editor.onDidChangeModelContent(() => {
    if (suppressNextEmit) {
      suppressNextEmit = false;
      return;
    }
    const val = editor?.getValue() ?? "";
    if (val !== props.modelValue) {
      emit("update:modelValue", val);
    }
  });
});

onBeforeUnmount(() => {
  editor?.dispose();
});

// Replace content using pushEditOperations so Monaco's undo stack is preserved
function replaceContent(newText: string) {
  if (!editor) return;
  const model = editor.getModel();
  if (!model) return;

  // Use pushEditOperations — this registers as a single undoable action
  suppressNextEmit = true;
  model.pushEditOperations(
    [],
    [
      {
        range: model.getFullModelRange(),
        text: newText,
      },
    ],
    () => null,
  );
  emit("update:modelValue", newText);
}

// Expose so parent can call it (used for URL-loaded initial value only)
defineExpose({ replaceContent });

function onDrop(e: DragEvent) {
  const file = e.dataTransfer?.files[0];
  if (!file) return;
  if (!file.name.endsWith(".json") && file.type !== "application/json") return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    replaceContent(ev.target?.result as string);
  };
  reader.readAsText(file);
}
</script>

<style scoped>
.editor-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
}
</style>
