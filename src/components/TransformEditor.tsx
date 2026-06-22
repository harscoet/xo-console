import Editor, { type BeforeMount } from "@monaco-editor/react";
import {
  configureMonaco,
  DEFAULT_TRANSFORM_SOURCE,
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

  return (
    <div className="transform-editor">
      <Editor
        height="120px"
        language="typescript"
        theme="vs-dark"
        value={source}
        onChange={(value) => onSourceChange?.(value ?? "")}
        beforeMount={handleBeforeMount}
        options={{ minimap: { enabled: false } }}
      />
    </div>
  );
}