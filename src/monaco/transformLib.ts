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

declare const value: JsonValue;
declare const variables: Variables;
`;

export const TRANSFORM_TYPE_LIB_URI = "file:///transform-types.d.ts";

export const DEFAULT_TRANSFORM_SOURCE = `function transform(value: JsonValue, variables: Variables): JsonValue {
  return value;
}`;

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