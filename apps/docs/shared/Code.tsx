/** A block of source code, shown as written. */
export function Code(props: { code: string }) {
  return (
    <pre class="docs-code" tabindex="0">
      <code>{props.code.trim()}</code>
    </pre>
  );
}
