import { MonacoDiffEditor } from '@motifx-community/monaco';

const BEFORE = '{\n  "name": "orders",\n  "pageSize": 50\n}';
const AFTER = '{\n  "name": "orders",\n  "pageSize": 100,\n  "sort": "id"\n}';

/** Two versions to read: neither text can be changed, and the changes are shown in one text. */
export default function ReadOnly() {
  return <MonacoDiffEditor label="What changed" language="json" height="10rem" original={BEFORE} originalLabel="Before" value={AFTER} sideBySide={false} readOnly />;
}
