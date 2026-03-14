// src/composables/useGenerator.ts

import { ref, computed, watch } from 'vue'
import { parseJSON } from '../utils/jsonParser'
import { inferType, TypeRegistry, toPascalCase } from '../utils/typeInference'
import { emitTypeScript } from '../utils/jsonToTs'
import type { GeneratorOptions, GeneratorResult } from '../types/generator'

const DEFAULT_JSON = `{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "role": "admin",
  "profile": {
    "age": 30,
    "city": "Berlin",
    "joinedAt": "2024-01-15T10:30:00Z"
  },
  "tags": ["typescript", "vue", "developer"],
  "posts": [
    { "id": 101, "title": "Hello World", "published": true },
    { "id": 102, "title": "TypeScript Tips" }
  ]
}`

export function useGenerator() {
  const jsonInput = ref<string>(loadFromUrl() ?? DEFAULT_JSON)

  const options = ref<GeneratorOptions>({
    outputMode: 'interface',
    rootTypeName: 'RootObject',
    tabSize: 2,
    namingConvention: 'original',
    dateHandling: 'string',
    generateEnums: false,
    enumThreshold: 5,
  })

  const result = computed<GeneratorResult>(() => {
    return generate(jsonInput.value, options.value)
  })

  // Sync URL with JSON input
  watch(jsonInput, (val) => {
    try {
      const encoded = btoa(unescape(encodeURIComponent(val)))
      const url = new URL(window.location.href)
      url.searchParams.set('data', encoded)
      window.history.replaceState(null, '', url.toString())
    } catch {
      // ignore URL encoding errors
    }
  }, { immediate: true })

  return {
    jsonInput,
    options,
    result,
  }
}

function generate(input: string, options: GeneratorOptions): GeneratorResult {
  const parsed = parseJSON(input)

  if (parsed.error) {
    return { output: '', error: parsed.error, typeCount: 0 }
  }

  if (parsed.value === null || parsed.value === undefined) {
    return { output: '', error: 'Empty input', typeCount: 0 }
  }

  try {
    const registry = new TypeRegistry()
    const rootName = toPascalCase(options.rootTypeName) || 'RootObject'
    const rootType = inferType(parsed.value, rootName, registry, options)

    const output = emitTypeScript(rootType, registry, { ...options, rootTypeName: rootName })
    const typeCount = registry.getAll().length

    return { output, error: null, typeCount }
  } catch (e) {
    return {
      output: '',
      error: e instanceof Error ? e.message : 'Unexpected error during generation',
      typeCount: 0,
    }
  }
}

function loadFromUrl(): string | null {
  try {
    const url = new URL(window.location.href)
    const encoded = url.searchParams.get('data')
    if (!encoded) return null
    return decodeURIComponent(escape(atob(encoded)))
  } catch {
    return null
  }
}
