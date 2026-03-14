<template>
  <aside :class="['options-panel', !open && 'collapsed']">
    <!-- Collapse toggle (desktop) -->
    <button class="collapse-btn" @click="$emit('toggle')" :title="open ? 'Hide options' : 'Show options'">
      <svg
        xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"
        :style="{ transform: open ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.22s ease' }"
      >
        <polyline points="15 18 9 12 15 6"/>
      </svg>
    </button>

    <div v-show="open" class="panel-inner">
      <div class="panel-header">
        <span class="panel-title">Options</span>
      </div>

      <div class="options-grid">
        <div class="option-group">
          <label class="option-label">Output Mode</label>
          <div class="toggle-row">
            <button :class="['toggle-btn', options.outputMode === 'interface' && 'active']" @click="options.outputMode = 'interface'">interface</button>
            <button :class="['toggle-btn', options.outputMode === 'type' && 'active']" @click="options.outputMode = 'type'">type</button>
          </div>
        </div>

        <div class="option-group">
          <label class="option-label" for="root-name">Root Type Name</label>
          <input id="root-name" v-model="options.rootTypeName" class="text-input" type="text" placeholder="RootObject" spellcheck="false" />
        </div>

        <div class="option-group">
          <label class="option-label">Tab Size</label>
          <div class="toggle-row">
            <button :class="['toggle-btn', options.tabSize === 2 && 'active']" @click="options.tabSize = 2">2</button>
            <button :class="['toggle-btn', options.tabSize === 4 && 'active']" @click="options.tabSize = 4">4</button>
          </div>
        </div>

        <div class="option-group">
          <label class="option-label">Key Naming</label>
          <div class="select-group">
            <button
              v-for="conv in namingOptions" :key="conv.value"
              :class="['toggle-btn small', options.namingConvention === conv.value && 'active']"
              @click="options.namingConvention = conv.value"
            >{{ conv.label }}</button>
          </div>
        </div>

        <div class="option-group">
          <label class="option-label">ISO Date Type</label>
          <div class="toggle-row">
            <button :class="['toggle-btn', options.dateHandling === 'string' && 'active']" @click="options.dateHandling = 'string'">string</button>
            <button :class="['toggle-btn', options.dateHandling === 'Date' && 'active']" @click="options.dateHandling = 'Date'">Date</button>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import type { GeneratorOptions } from '../types/generator'

defineProps<{
  options: GeneratorOptions
  open: boolean
}>()

defineEmits<{ toggle: [] }>()

const namingOptions = [
  { label: 'original', value: 'original' as const },
  { label: 'camelCase', value: 'camelCase' as const },
  { label: 'PascalCase', value: 'pascalCase' as const },
]
</script>

<style scoped>
.options-panel {
  position: relative;
  width: 220px;
  flex-shrink: 0;
  background: var(--bg-panel);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  transition: width 0.22s ease;
  overflow: hidden;
}

.options-panel.collapsed {
  width: 34px;
}

.collapse-btn {
  position: absolute;
  top: 8px;
  right: 6px;
  z-index: 10;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid var(--border);
  border-radius: 4px;
  color: var(--text-muted);
  cursor: pointer;
  transition: border-color 0.15s, color 0.15s;
  flex-shrink: 0;
}

.collapse-btn:hover {
  border-color: var(--accent);
  color: var(--text);
}

.panel-inner {
  width: 220px;
  min-width: 220px;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.panel-header {
  height: 38px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-bottom: 1px solid var(--border);
}

.panel-title {
  font-family: 'Syne', sans-serif;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.options-grid {
  padding: 14px 12px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.option-group {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.option-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--text-muted);
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.toggle-row,
.select-group {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.toggle-btn {
  flex: 1;
  padding: 5px 8px;
  background: var(--bg-btn);
  border: 1px solid var(--border);
  border-radius: 5px;
  color: var(--text-dim);
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}

.toggle-btn.small {
  flex: none;
  font-size: 10px;
  padding: 4px 7px;
}

.toggle-btn:hover {
  border-color: var(--accent);
  color: var(--text);
}

.toggle-btn.active {
  background: var(--accent-muted);
  border-color: #3a5e8a;
  color: #90b8f0;
}

.text-input {
  width: 100%;
  padding: 6px 9px;
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: 5px;
  color: var(--text);
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  outline: none;
  transition: border-color 0.15s;
  box-sizing: border-box;
}

.text-input:focus {
  border-color: #3a5e8a;
}

@media (max-width: 768px) {
  .options-panel {
    display: none;
  }
}
</style>
