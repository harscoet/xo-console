import { useMemo, useState } from "react";
import { TransformEditor } from "./components/TransformEditor";
import {
  TRANSFORM_CLOSING,
  TRANSFORM_SIGNATURE,
} from "./monaco/transformLib";
import type { JsonValue } from "./types/transform";
import "./App.css";

const SAMPLE_VALUE: JsonValue = {
  name: "Widget",
  price: 42,
  tags: ["new", "sale"],
};

const SAMPLE_VARIABLES = {
  productId: "prod_abc123",
};

function App() {
  const [expression, setExpression] = useState("value");

  const fullFunction = useMemo(
    () => `${TRANSFORM_SIGNATURE}${expression}${TRANSFORM_CLOSING}`,
    [expression],
  );

  return (
    <main className="app">
      <header className="app__header">
        <h1>xo-console</h1>
        <p className="app__subtitle">
          Edit only the return expression.{" "}
          <code>value</code> is typed as <code>JsonValue</code>,{" "}
          <code>variables</code> as <code>{"{ productId: string }"}</code>.
        </p>
      </header>

      <section className="panel">
        <h2>Transform</h2>
        <TransformEditor
          expression={expression}
          onExpressionChange={setExpression}
        />
      </section>

      <section className="panel panel--muted">
        <h2>Context</h2>
        <div className="context-grid">
          <div>
            <h3>value</h3>
            <pre>{JSON.stringify(SAMPLE_VALUE, null, 2)}</pre>
          </div>
          <div>
            <h3>variables</h3>
            <pre>{JSON.stringify(SAMPLE_VARIABLES, null, 2)}</pre>
          </div>
        </div>
      </section>

      <section className="panel panel--muted">
        <h2>Assembled function</h2>
        <pre className="assembled">
          <code>{fullFunction}</code>
        </pre>
      </section>
    </main>
  );
}

export default App;