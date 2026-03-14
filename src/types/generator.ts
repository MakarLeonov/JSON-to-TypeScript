// src/types/generator.ts

export type OutputMode = 'interface' | 'type'

export type NamingConvention = 'original' | 'camelCase' | 'pascalCase'

export type TabSize = 2 | 4

export type DateHandling = 'string' | 'Date'

export interface GeneratorOptions {
  outputMode: OutputMode
  rootTypeName: string
  tabSize: TabSize
  namingConvention: NamingConvention
  dateHandling: DateHandling
  generateEnums: boolean
  enumThreshold: number // max unique values to treat as enum
}

export interface GeneratorResult {
  output: string
  error: string | null
  typeCount: number
}

export interface TypeDefinition {
  name: string
  fields: FieldDefinition[]
  isEnum?: boolean
  enumValues?: string[]
}

export interface FieldDefinition {
  key: string
  type: string
  optional: boolean
  comment?: string
}

export interface InferredType {
  kind: 'primitive' | 'object' | 'array' | 'union' | 'null' | 'date' | 'enum'
  value?: string
  children?: InferredType[]
  typeName?: string
}
