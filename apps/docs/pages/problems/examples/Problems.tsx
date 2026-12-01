import { reactive } from '@motifx/core';
import { MonacoEditor, type MonacoMarker, type MonacoProblem } from '@motifx-community/monaco';
import { Button, Stack } from '@motifx-community/ui';

const key = (p: MonacoProblem) => `${p.owner}:${p.startLineNumber}:${p.startColumn}:${p.message}`;

/** A marker the app gives, beside the ones the engine's JSON service finds; the list under the editor shows both. */
export default function Problems() {
  const s = reactive({
    json: '{\n  "name": "orders",\n  "pageSize": 5000,\n  "sort": \n}',
    markers: [] as MonacoMarker[],
    problems: [] as MonacoProblem[],
  });

  // What a server would answer: the page size is over its limit.
  const check = () => {
    s.markers = [{ message: 'The page size cannot be more than 1000.', severity: 'warning', startLineNumber: 3, startColumn: 15, endColumn: 19, source: 'server' }];
  };

  return (
    <Stack>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Check on the server" variant="outline" onclick={check} />
        <Button text="Clear its answer" variant="outline" onclick={() => (s.markers = [])} />
        <output class="docs-log">{() => `${s.problems.length} problem(s)`}</output>
      </Stack>
      <MonacoEditor
        label="Settings"
        language="json"
        height="10rem"
        minimap={false}
        markers={() => s.markers}
        onProblemsChanged={(e) => (s.problems = [...e.problems])}
        x-model={() => s.json}
      />
      <ul class="docs-problems">
        {s.problems.map((p) => (
          <li key={key(p)} data-severity={p.severity}>
            <strong>{p.severity}</strong> {`line ${p.startLineNumber}: ${p.message} (${p.owner})`}
          </li>
        ))}
      </ul>
    </Stack>
  );
}
