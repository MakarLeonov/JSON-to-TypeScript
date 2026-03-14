// src/utils/typeInference.ts
// Responsible for analyzing JSON values and producing structured type descriptions

import { isObject, isArray, isISODate } from './jsonParser'
import type { GeneratorOptions } from '../types/generator'

export type JSType =
  | { kind: 'string' }
  | { kind: 'number' }
  | { kind: 'boolean' }
  | { kind: 'null' }
  | { kind: 'date' }
  | { kind: 'literal'; value: string }
  | { kind: 'array'; element: JSType }
  | { kind: 'object'; name: string; fields: Map<string, FieldInfo> }
  | { kind: 'union'; members: JSType[] }
  | { kind: 'any' }
  | { kind: 'enum'; name: string; values: string[] }

export interface FieldInfo {
  type: JSType
  optional: boolean
}

export interface ObjectShape {
  name: string
  fields: Map<string, FieldInfo>
}

// Registry of collected object shapes for deduplication
export class TypeRegistry {
  private shapes: Map<string, ObjectShape> = new Map()
  private nameCounter: Map<string, number> = new Map()

  register(shape: ObjectShape): string {
    // Try to find a structurally identical existing type
    for (const [existingName, existing] of this.shapes.entries()) {
      if (shapesAreIdentical(existing, shape)) {
        return existingName
      }
    }

    const finalName = this.uniqueName(shape.name)
    this.shapes.set(finalName, { ...shape, name: finalName })
    return finalName
  }

  private uniqueName(base: string): string {
    if (!this.shapes.has(base)) return base
    const count = (this.nameCounter.get(base) ?? 1) + 1
    this.nameCounter.set(base, count)
    return `${base}${count}`
  }

  getAll(): ObjectShape[] {
    return Array.from(this.shapes.values())
  }

  clear(): void {
    this.shapes.clear()
    this.nameCounter.clear()
  }
}

function shapesAreIdentical(a: ObjectShape, b: ObjectShape): boolean {
  if (a.fields.size !== b.fields.size) return false
  for (const [key, fieldA] of a.fields.entries()) {
    const fieldB = b.fields.get(key)
    if (!fieldB) return false
    if (fieldA.optional !== fieldB.optional) return false
    if (!typesAreIdentical(fieldA.type, fieldB.type)) return false
  }
  return true
}

export function typesAreIdentical(a: JSType, b: JSType): boolean {
  if (a.kind !== b.kind) return false
  if (a.kind === 'object' && b.kind === 'object') return a.name === b.name
  if (a.kind === 'array' && b.kind === 'array') return typesAreIdentical(a.element, b.element)
  if (a.kind === 'union' && b.kind === 'union') {
    return a.members.length === b.members.length &&
      a.members.every((m, i) => b.kind === 'union' && typesAreIdentical(m, b.members[i]))
  }
  if (a.kind === 'literal' && b.kind === 'literal') return a.value === b.value
  return true
}

// Main inference entry: given a JSON value + a proposed type name, return a JSType
export function inferType(
  value: unknown,
  name: string,
  registry: TypeRegistry,
  options: GeneratorOptions
): JSType {
  if (value === null) return { kind: 'null' }
  if (typeof value === 'boolean') return { kind: 'boolean' }
  if (typeof value === 'number') return { kind: 'number' }
  if (typeof value === 'string') {
    if (options.dateHandling === 'Date' && isISODate(value)) {
      return { kind: 'date' }
    }
    return { kind: 'string' }
  }

  if (isArray(value)) {
    return inferArrayType(value, name, registry, options)
  }

  if (isObject(value)) {
    return inferObjectType(value, name, registry, options)
  }

  return { kind: 'any' }
}

function inferArrayType(
  arr: unknown[],
  name: string,
  registry: TypeRegistry,
  options: GeneratorOptions
): JSType {
  if (arr.length === 0) return { kind: 'array', element: { kind: 'any' } }

  // If array of objects: merge all objects to detect optional fields & union types
  const allObjects = arr.every(isObject)
  if (allObjects) {
    const merged = mergeObjects(arr as Record<string, unknown>[], name, registry, options)
    return { kind: 'array', element: merged }
  }

  // Mixed array: collect all element types, deduplicate, union if needed
  const elementTypes = arr.map((item) => inferType(item, name + 'Item', registry, options))
  const unique = deduplicateTypes(elementTypes)
  const element = unique.length === 1 ? unique[0] : { kind: 'union' as const, members: unique }
  return { kind: 'array', element }
}

function mergeObjects(
  objects: Record<string, unknown>[],
  name: string,
  registry: TypeRegistry,
  options: GeneratorOptions
): JSType {
  // Collect all keys and per-key values
  const keyValues = new Map<string, unknown[]>()
  for (const obj of objects) {
    for (const key of Object.keys(obj)) {
      if (!keyValues.has(key)) keyValues.set(key, [])
      keyValues.get(key)!.push(obj[key])
    }
  }

  const fields = new Map<string, FieldInfo>()
  for (const [key, values] of keyValues.entries()) {
    const optional = values.length < objects.length
    const types = values.map((v) => inferType(v, toPascalCase(key), registry, options))
    const unique = deduplicateTypes(types)
    let type: JSType = unique.length === 1 ? unique[0] : { kind: 'union', members: unique }

    // Enum detection for string fields
    if (options.generateEnums && isAllLiterals(unique)) {
      const vals = unique.map((t) => (t as { kind: 'literal'; value: string }).value)
      if (vals.length <= options.enumThreshold) {
        const enumName = toPascalCase(key)
        type = { kind: 'enum', name: enumName, values: vals }
      }
    }

    fields.set(key, { type, optional })
  }

  const shape: ObjectShape = { name, fields }
  const registeredName = registry.register(shape)
  return { kind: 'object', name: registeredName, fields }
}

function inferObjectType(
  obj: Record<string, unknown>,
  name: string,
  registry: TypeRegistry,
  options: GeneratorOptions
): JSType {
  const fields = new Map<string, FieldInfo>()
  for (const [key, value] of Object.entries(obj)) {
    const childName = toPascalCase(key)
    let type = inferType(value, childName, registry, options)

    // Enum detection for string literal fields
    if (options.generateEnums && type.kind === 'string' && typeof value === 'string') {
      // single value — we can still emit a literal if desired; leave as string for now
    }

    fields.set(key, { type, optional: false })
  }

  const shape: ObjectShape = { name, fields }
  const registeredName = registry.register(shape)
  return { kind: 'object', name: registeredName, fields }
}

function deduplicateTypes(types: JSType[]): JSType[] {
  const seen: JSType[] = []
  for (const t of types) {
    if (!seen.some((s) => typesAreIdentical(s, t))) {
      seen.push(t)
    }
  }
  return seen
}

function isAllLiterals(types: JSType[]): boolean {
  return types.every((t) => t.kind === 'literal' || t.kind === 'string')
}

export function toPascalCase(str: string): string {
  return str
    .replace(/[-_\s]+(.)/g, (_, c) => c.toUpperCase())
    .replace(/^(.)/, (c) => c.toUpperCase())
}

export function toCamelCase(str: string): string {
  const pascal = toPascalCase(str)
  return pascal.charAt(0).toLowerCase() + pascal.slice(1)
}

export function applyNamingConvention(key: string, convention: GeneratorOptions['namingConvention']): string {
  switch (convention) {
    case 'camelCase': return toCamelCase(key)
    case 'pascalCase': return toPascalCase(key)
    default: return key
  }
}
