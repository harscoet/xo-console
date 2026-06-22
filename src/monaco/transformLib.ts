export const TRANSFORM_TYPE_LIB = `
type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

interface Variables {
  productId?: string | null;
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

function isLockedLine(lineNumber: number, lineCount: number): boolean {
  return lineNumber === 1 || lineNumber === lineCount;
}

function selectionIncludesEditableLines(
  selection: import("monaco-editor").Selection,
  lineCount: number,
): boolean {
  if (selection.isEmpty()) {
    return false;
  }

  for (let line = selection.startLineNumber; line <= selection.endLineNumber; line++) {
    if (line > 1 && line < lineCount) {
      return true;
    }
  }

  return false;
}

export function attachLockedLineGuards(
  editor: import("monaco-editor").editor.IStandaloneCodeEditor,
  monaco: typeof import("monaco-editor"),
) {
  const model = editor.getModel();
  if (!model) {
    return;
  }

  let restoring = false;

  model.onDidChangeContent(() => {
    if (restoring) {
      return;
    }

    const enforced = enforceLockedLines(model.getValue());
    if (enforced === model.getValue()) {
      return;
    }

    restoring = true;
    model.setValue(enforced);
    restoring = false;
  });

  editor.onKeyDown((event) => {
    const position = editor.getPosition();
    const selection = editor.getSelection();
    if (!position || !selection) {
      return;
    }

    const lineCount = model.getLineCount();
    if (selectionIncludesEditableLines(selection, lineCount)) {
      return;
    }

    const onLockedLines =
      isLockedLine(position.lineNumber, lineCount) ||
      isLockedLine(selection.startLineNumber, lineCount) ||
      isLockedLine(selection.endLineNumber, lineCount);

    if (!onLockedLines) {
      return;
    }

    if (
      event.keyCode === monaco.KeyCode.KeyC &&
      (event.ctrlKey || event.metaKey)
    ) {
      return;
    }
    if (
      event.keyCode === monaco.KeyCode.KeyA &&
      (event.ctrlKey || event.metaKey)
    ) {
      return;
    }

    const navigationKeys = [
      monaco.KeyCode.LeftArrow,
      monaco.KeyCode.RightArrow,
      monaco.KeyCode.UpArrow,
      monaco.KeyCode.DownArrow,
      monaco.KeyCode.Home,
      monaco.KeyCode.End,
      monaco.KeyCode.PageUp,
      monaco.KeyCode.PageDown,
    ];
    if (navigationKeys.includes(event.keyCode)) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
  });
}

let monacoConfigured = false;

export function configureMonaco(monaco: typeof import("monaco-editor")) {
  if (monacoConfigured) {
    return;
  }
  monacoConfigured = true;

  monaco.typescript.typescriptDefaults.setCompilerOptions({
    // Monaco / editor runtime
    target: monaco.typescript.ScriptTarget.ES2020, // Emit and type-check against ES2020 syntax and libs.
    allowNonTsExtensions: true, // Allow virtual .ts files without a real file extension on disk.
    noEmit: true, // Type-check only; Monaco does not emit JavaScript output files.
    moduleResolution: monaco.typescript.ModuleResolutionKind.NodeJs, // Resolve imports the Node.js way (required for extra libs).

    // Strict mode umbrella and core checks
    strict: true, // Enables the main strict family below (null checks, implicit any, etc.).
    strictNullChecks: true, // null and undefined are distinct; nullable values must be narrowed before use.
    strictFunctionTypes: true, // Function parameters are checked contravariantly (stricter callback typing).
    strictBindCallApply: true, // bind/call/apply must match the original function signature.
    strictPropertyInitialization: true, // Class properties must be initialized in the constructor or at declaration.
    noImplicitAny: true, // Error when TypeScript would infer the any type implicitly.
    noImplicitThis: true, // Error when this has an implicit any type.
    alwaysStrict: true, // Parse in strict mode and emit "use strict" semantics.
    useUnknownInCatchVariables: true, // catch (e) types e as unknown instead of any.

    // Unused code
    noUnusedLocals: true, // Error on unused local variables.
    noUnusedParameters: true, // Error on unused function parameters.

    // Stricter nullability and access patterns
    exactOptionalPropertyTypes: true, // Optional props differ from prop?: T | undefined; undefined must be explicit.
    noUncheckedIndexedAccess: true, // obj[key] and arr[i] include undefined in the result type.
    noPropertyAccessFromIndexSignature: true, // Force obj["key"] when the type only has an index signature.

    // Control flow and overrides
    noImplicitReturns: true, // All code paths in a function must return a value when a return type is declared.
    noFallthroughCasesInSwitch: true, // Disallow switch cases that fall through without break/return.
    noImplicitOverride: true, // Subclass overrides must use the override keyword.

    // Disallowed patterns
    allowUnreachableCode: false, // Error on code after return/throw/break/continue.
    allowUnusedLabels: false, // Error on labels that are never used.
  });

  monaco.typescript.typescriptDefaults.setDiagnosticsOptions({
    noSemanticValidation: false, // Keep type-aware diagnostics (strict rules, unused vars, null checks, etc.).
    noSyntaxValidation: false, // Keep syntax diagnostics (parse errors, invalid statements, etc.).
  });

  monaco.typescript.typescriptDefaults.addExtraLib(
    TRANSFORM_TYPE_LIB,
    TRANSFORM_TYPE_LIB_URI,
  );
}