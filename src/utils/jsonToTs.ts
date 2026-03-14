// src/utils/jsonToTs.ts
// Converts inferred JSType tree + TypeRegistry into TypeScript source code

import type { GeneratorOptions } from '../types/generator'
import type { JSType, TypeRegistry, ObjectShape } from './typeInference'
import { applyNamingConvention, toPascalCase } from './typeInference'

// ------------------------------------------------------------------
// Public API
// ------------------------------------------------------------------

export function emitTypeScript(
  rootType: JSType,
  registry: TypeRegistry,
  options: GeneratorOptions
): string {
  const { tabSize, outputMode } = options
  const indent = ' '.repeat(tabSize)
  const blocks: string[] = []
  const emittedEnums = new Set<string>()

  // Gather all registered object shapes (already deduplicated & named)
  const shapes = registry.getAll()

  // First pass: emit any enum types discovered inside shapes
  for (const shape of shapes) {
    for (const [, field] of shape.fields.entries()) {
      if (field.type.kind === 'enum' && !emittedEnums.has(field.type.name)) {
        blocks.push(emitEnum(field.type.name, field.type.values, options))
        emittedEnums.add(field.type.name)
      }
    }
  }

  // Emit object shapes — root first, then the rest
  const rootName = getRootName(rootType, options)
  const orderedShapes = orderShapes(shapes, rootName)

  for (const shape of orderedShapes) {
    if (outputMode === 'interface') {
      blocks.push(emitInterface(shape, indent, options, emittedEnums))
    } else {
      blocks.push(emitTypeAlias(shape, indent, options, emittedEnums))
    }
  }

  // If root is an array, emit a helpful root alias
  if (rootType.kind === 'array') {
    const elementTypeStr = jsTypeToString(rootType.element, options)
    const rootAlias = options.rootTypeName
    blocks.push(
      outputMode === 'interface'
        ? `type ${rootAlias} = ${elementTypeStr}[]`
        : `type ${rootAlias} = ${elementTypeStr}[]`
    )
  }

  return blocks.filter(Boolean).join('\n\n')
}

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------

function getRootName(rootType: JSType, options: GeneratorOptions): string {
  if (rootType.kind === 'object') return rootType.name
  if (rootType.kind === 'array' && rootType.element.kind === 'object') return rootType.element.name
  return options.rootTypeName
}

function orderShapes(shapes: ObjectShape[], rootName: string): ObjectShape[] {
  const root = shapes.find((s) => s.name === rootName)
  const rest = shapes.filter((s) => s.name !== rootName)
  return root ? [root, ...rest] : shapes
}

function emitInterface(
  shape: ObjectShape,
  indent: string,
  options: GeneratorOptions,
  emittedEnums: Set<string>
): string {
  const lines: string[] = [`interface ${shape.name} {`]
  for (const [rawKey, field] of shape.fields.entries()) {
    const key = applyNamingConvention(rawKey, options.namingConvention)
    const typeStr = fieldTypeToString(field.type, options, emittedEnums)
    const optMark = field.optional ? '?' : ''
    lines.push(`${indent}${key}${optMark}: ${typeStr}`)
  }
  lines.push('}')
  return lines.join('\n')
}

function emitTypeAlias(
  shape: ObjectShape,
  indent: string,
  options: GeneratorOptions,
  emittedEnums: Set<string>
): string {
  const lines: string[] = [`type ${shape.name} = {`]
  for (const [rawKey, field] of shape.fields.entries()) {
    const key = applyNamingConvention(rawKey, options.namingConvention)
    const typeStr = fieldTypeToString(field.type, options, emittedEnums)
    const optMark = field.optional ? '?' : ''
    lines.push(`${indent}${key}${optMark}: ${typeStr}`)
  }
  lines.push('}')
  return lines.join('\n')
}

function emitEnum(name: string, values: string[], options: GeneratorOptions): string {
  if (options.generateEnums) {
    // Emit as union type (readable, tree-shakeable)
    const union = values.map((v) => JSON.stringify(v)).join(' | ')
    return `type ${name} = ${union}`
  }
  return ''
}

function fieldTypeToString(
  type: JSType,
  options: GeneratorOptions,
  emittedEnums: Set<string>
): string {
  if (type.kind === 'enum') {
    // Reference the enum type by name; it was already emitted
    if (emittedEnums.has(type.name)) return type.name
    // Inline fallback if for some reason it wasn't emitted
    return type.values.map((v) => JSON.stringify(v)).join(' | ')
  }
  return jsTypeToString(type, options)
}

export function jsTypeToString(type: JSType, options: GeneratorOptions): string {
  switch (type.kind) {
    case 'string': return 'string'
    case 'number': return 'number'
    case 'boolean': return 'boolean'
    case 'null': return 'null'
    case 'any': return 'any'
    case 'date': return 'Date'
    case 'literal': return JSON.stringify(type.value)
    case 'object': return type.name
    case 'enum': return type.values.map((v) => JSON.stringify(v)).join(' | ')
    case 'array': {
      const elementStr = jsTypeToString(type.element, options)
      // Wrap unions in parens: (A | B)[]
      if (type.element.kind === 'union') return `(${elementStr})[]`
      return `${elementStr}[]`
    }
    case 'union': {
      const deduped = deduplicateStrings(type.members.map((m) => jsTypeToString(m, options)))
      return deduped.join(' | ')
    }
  }
}

function deduplicateStrings(arr: string[]): string[] {
  return [...new Set(arr)]
}
