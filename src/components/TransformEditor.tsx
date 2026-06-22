import Editor, { type OnMount } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import { useCallback } from "react";
import {
  TRANSFORM_CLOSING,
  TRANSFORM_SIGNATURE,
  TRANSFORM_TYPE_LIB,
  TRANSFORM_TYPE_LIB_URI,
} from "../monaco/transformLib";

const EXPRESSION_URI = "file:///transform-expression.ts";
const DEFAULT_EXPRESSION = "value";

let monacoConfigured = false;

function configureMonaco() {
  if (monacoConfigured) {
    return;
  }
  monacoConfigured = true;

  monaco.typescript.typescriptDefaults.setCompilerOptions({
    target: monaco.typescript.ScriptTarget.ES2020,
    allowNonTsExtensions: true,
    strict: true,
    noEmit: true,
    moduleResolution: monaco.typescript.ModuleResolutionKind.NodeJs,
  });

  monaco.typescript.typescriptDefaults.setDiagnosticsOptions({
    noSemanticValidation: false,
    noSyntaxValidation: false,
  });

  monaco.typescript.typescriptDefaults.addExtraLib(
    TRANSFORM_TYPE_LIB,
    TRANSFORM_TYPE_LIB_URI,
  );
}

interface TransformEditorProps {
  expression?: string;
  onExpressionChange?: (expression: string) => void;
}

export function TransformEditor({
  expression = DEFAULT_EXPRESSION,
  onExpressionChange,
}: TransformEditorProps) {
  const handleMount: OnMount = useCallback((editor) => {
    configureMonaco();

    const model = monaco.editor.createModel(
      expression,
      "typescript",
      monaco.Uri.parse(EXPRESSION_URI),
    );
    editor.setModel(model);
  }, []);

  const handleChange = useCallback(
    (value?: string) => {
      onExpressionChange?.(value ?? "");
    },
    [onExpressionChange],
  );

  return (
    <div className="transform-editor">
      <pre className="transform-editor__signature" aria-hidden="true">
        <code>{TRANSFORM_SIGNATURE}</code>
      </pre>
      <div className="transform-editor__body">
        <Editor
          height="120px"
          defaultLanguage="typescript"
          defaultValue={expression}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            lineNumbers: "off",
            glyphMargin: false,
            folding: false,
            lineDecorationsWidth: 0,
            lineNumbersMinChars: 0,
            scrollBeyondLastLine: false,
            wordWrap: "on",
            fontSize: 14,
            fontFamily: "Menlo, Monaco, 'Courier New', monospace",
            padding: { top: 12, bottom: 12 },
            renderLineHighlight: "none",
            overviewRulerLanes: 0,
            hideCursorInOverviewRuler: true,
            scrollbar: { vertical: "auto", horizontal: "hidden" },
          }}
          onMount={handleMount}
          onChange={handleChange}
        />
      </div>
      <pre className="transform-editor__signature" aria-hidden="true">
        <code>{TRANSFORM_CLOSING}</code>
      </pre>
    </div>
  );
}