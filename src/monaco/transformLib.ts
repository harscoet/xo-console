export const TRANSFORM_TYPE_LIB = `
type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

interface Variables {
  productId?: string;
}

`;

export const TRANSFORM_TYPE_LIB_URI = "file:///transform-types.d.ts";

export const TRANSFORM_SIGNATURE =
  "function transform(value: JsonValue, variables: Variables): JsonValue {";

export const TRANSFORM_CLOSING = "}";

export const DEFAULT_TRANSFORM_BODY = "  \n  return value;";

export const BODY_MIN_INDENT = 2;

export const DEFAULT_CURSOR_LINE = 2;
export const DEFAULT_CURSOR_COLUMN = BODY_MIN_INDENT + 1;

export const DEFAULT_TRANSFORM_SOURCE = `${TRANSFORM_SIGNATURE}
${DEFAULT_TRANSFORM_BODY}
${TRANSFORM_CLOSING}`;

function enforceBodyIndent(line: string): string {
  const content = line.trimStart();
  if (content === "") {
    return " ".repeat(BODY_MIN_INDENT);
  }

  const indent = line.length - content.length;
  if (indent < BODY_MIN_INDENT) {
    return `${" ".repeat(BODY_MIN_INDENT)}${content}`;
  }

  return line;
}

export function enforceLockedLines(source: string): string {
  const lines = source.split("\n");
  const bodyLines =
    lines.length > 2 ? lines.slice(1, -1) : DEFAULT_TRANSFORM_BODY.split("\n");
  const body = bodyLines.map(enforceBodyIndent).join("\n");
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