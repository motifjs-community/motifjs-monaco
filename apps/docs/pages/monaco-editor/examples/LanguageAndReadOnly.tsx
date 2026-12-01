import { reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';
import { Button, Stack } from '@motifx-community/ui';

const SAMPLES: Record<string, string> = {
  typescript: 'interface Customer {\n  id: number;\n  name: string;\n}\n\nexport function label(customer: Customer): string {\n  return `${customer.id}: ${customer.name}`;\n}',
  json: '{\n  "name": "orders",\n  "pageSize": 50,\n  "columns": ["id", "customer", "total"]\n}',
  css: '.card {\n  display: grid;\n  gap: 1rem;\n  padding: 1.5rem;\n}',
  html: '<section class="card">\n  <h2>Orders</h2>\n  <p>Fifty rows a page.</p>\n</section>',
};

/** The language and the read-only state follow the state: both are props that take a function. */
export default function LanguageAndReadOnly() {
  const s = reactive({ language: 'typescript', code: SAMPLES.typescript, locked: false });

  const show = (language: string) => {
    s.language = language;
    s.code = SAMPLES[language];
  };

  return (
    <Stack>
      <Stack orientation="horizontal" wrap align="center">
        <Button
          text={() => `Language: ${s.language}`}
          variant="outline"
          menu={Object.keys(SAMPLES).map((language) => ({ text: language, checked: () => s.language === language, click: () => show(language) }))}
        />
        <Button text="Read-only" variant="outline" toggle x-model={() => s.locked} />
      </Stack>
      <MonacoEditor label="Source" language={() => s.language} readOnly={() => s.locked} height="16rem" x-model={() => s.code} />
    </Stack>
  );
}
