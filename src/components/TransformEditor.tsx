import Editor, { type BeforeMount, type OnMount } from "@monaco-editor/react";
import { useCallback } from "react";
import {
  attachLockedLineGuards,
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

  const handleMount: OnMount = useCallback((editor, monaco) => {
    attachLockedLineGuards(editor, monaco);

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