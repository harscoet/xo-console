export const TRANSFORM_TYPE_LIB = `
type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

interface Variables {
  productId: string;
}

`;

export const TRANSFORM_TYPE_LIB_URI = "file:///transform-types.d.ts";

export const TRANSFORM_SIGNATURE =
  "function transform(value: JsonValue, variables: Variables): JsonValue {";

export const TRANSFORM_CLOSING = "}";

export const DEFAULT_TRANSFORM_BODY = "  return value;";

export const DEFAULT_TRANSFORM_SOURCE = `${TRANSFORM_SIGNATURE}
${DEFAULT_TRANSFORM_BODY}
${TRANSFORM_CLOSING}`;

export function enforceLockedLines(source: string): string {
  const lines = source.split("\n");
  const body =
    lines.length > 2 ? lines.slice(1, -1).join("\n") : DEFAULT_TRANSFORM_BODY;
  return [TRANSFORM_SIGNATURE, body, TRANSFORM_CLOSING].join("\n");
}

let monacoConfigured = false;

export function configureMonaco(monaco: typeof import("monaco-editor")) {
  if (monacoConfigured) {
    return;
  }
  monacoConfigured = true;

  monaco.typescript.typescriptDefaults.addExtraLib(
    TRANSFORM_TYPE_LIB,
    TRANSFORM_TYPE_LIB_URI,
  );
}