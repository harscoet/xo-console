import Editor, { type BeforeMount, type OnMount } from "@monaco-editor/react";
import { useCallback } from "react";
import {
  configureMonaco,
  DEFAULT_TRANSFORM_SOURCE,
  enforceLockedLines,
  TRANSFORM_CLOSING,
  TRANSFORM_SIGNATURE,
} from "../monaco/transformLib";

interface TransformEditorProps {
  source?: string;
  onSourceChange?: (source: string) => void;
}

export function TransformEditor({
  source = DEFAULT_TRANSFORM_SOURCE,
  onSourceChange,
}: TransformEditorProps) {
  const handleBeforeMount: BeforeMount = (monaco) => {
    configureMonaco(monaco);
  };

  const handleMount: OnMount = useCallback((editor) => {
    const model = editor.getModel();
    if (!model) {
      return;
    }

    let restoring = false;

    model.onDidChangeContent(() => {
      if (restoring) {
        return;
      }

      const lines = model.getValue().split("\n");
      if (
        lines[0] === TRANSFORM_SIGNATURE &&
        lines[lines.length - 1] === TRANSFORM_CLOSING
      ) {
        return;
      }

      restoring = true;
      model.setValue(enforceLockedLines(model.getValue()));
      restoring = false;
    });

    editor.onDidChangeCursorPosition((event) => {
      const lineCount = model.getLineCount();
      if (event.position.lineNumber === 1 || event.position.lineNumber === lineCount) {
        const targetLine = Math.min(2, Math.max(2, lineCount - 1));
        editor.setPosition({
          lineNumber: targetLine,
          column: model.getLineMaxColumn(targetLine),
        });
      }
    });
  }, []);

  const handleChange = useCallback(
    (value?: string) => {
      onSourceChange?.(enforceLockedLines(value ?? ""));
    },
    [onSourceChange],
  );

  return (
    <div className="transform-editor">
      <Editor
        height="120px"
        language="typescript"
        theme="vs-dark"
        value={source}
        onChange={handleChange}
        beforeMount={handleBeforeMount}
        onMount={handleMount}
        options={{ minimap: { enabled: false } }}
      />
    </div>
  );
}