/** A reference table: the first column is the name, shown as code. */
export function ApiTable(props: { head: string[]; rows: string[][] }) {
  return (
    <div class="docs-table" tabindex="0">
      <table>
        <thead>
          <tr>
            {props.head.map((h) => (
              <th>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {props.rows.map((cells) => (
            <tr>
              {cells.map((cell, i) => (i === 0 ? <td><code>{cell}</code></td> : <td>{cell}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
