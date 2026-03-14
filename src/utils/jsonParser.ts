// src/utils/jsonParser.ts

export interface ParseResult {
  value: unknown;
  error: string | null;
}

export function parseJSON(input: string): ParseResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { value: null, error: "Input is empty" };
  }

  try {
    const value = JSON.parse(trimmed);
    return { value, error: null };
  } catch (e) {
    if (e instanceof SyntaxError) {
      return { value: null, error: formatSyntaxError(e, trimmed) };
    }
    return { value: null, error: "Invalid JSON" };
  }
}

function formatSyntaxError(e: SyntaxError, input: string): string {
  const match = e.message.match(/position (\d+)/);
  if (match) {
    const pos = parseInt(match[1], 10);
    const lines = input.slice(0, pos).split("\n");
    const line = lines.length;
    const col = lines[lines.length - 1].length + 1;
    return `JSON parse error at line ${line}, column ${col}: ${e.message}`;
  }
  return `JSON parse error: ${e.message}`;
}

export function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function isArray(v: unknown): v is unknown[] {
  return Array.isArray(v);
}

export function isPrimitive(v: unknown): boolean {
  return (
    typeof v === "string" || typeof v === "number" || typeof v === "boolean"
  );
}

export function isISODate(v: string): boolean {
  // Covers ISO 8601: 2024-05-12T10:12:44Z, 2024-05-12, 2024-05-12T10:12:44.000Z
  return /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?)?$/.test(
    v,
  );
}
