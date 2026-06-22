import Editor, { type BeforeMount, type OnMount } from "@monaco-editor/react";
import { useCallback } from "react";
import {
  configureMonaco,
  DEFAULT_CURSOR_COLUMN,
  DEFAULT_CURSOR_LINE,
  DEFAULT_TRANSFORM_SOURCE,
  enforceLockedLines,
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

      const enforced = enforceLockedLines(model.getValue());
      if (enforced === model.getValue()) {
        return;
      }

      restoring = true;
      model.setValue(enforced);
      restoring = false;
    });

    editor.onDidChangeCursorPosition((event) => {
      const lineCount = model.getLineCount();
      if (event.position.lineNumber === 1 || event.position.lineNumber === lineCount) {
        editor.setPosition({
          lineNumber: DEFAULT_CURSOR_LINE,
          column: DEFAULT_CURSOR_COLUMN,
        });
      }
    });

    const placeDefaultCursor = () => {
      editor.setPosition({
        lineNumber: DEFAULT_CURSOR_LINE,
        column: DEFAULT_CURSOR_COLUMN,
      });
      editor.focus();
    };

    requestAnimationFrame(placeDefaultCursor);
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
        height="200px"
        language="typescript"
        theme="vs-dark"
        value={source}
        onChange={handleChange}
        beforeMount={handleBeforeMount}
        onMount={handleMount}
        options={{
          minimap: { enabled: false },
          tabSize: 2,
          autoIndent: "full",
          detectIndentation: false,
          fixedOverflowWidgets: true,
        }}
      />
    </div>
  );
}