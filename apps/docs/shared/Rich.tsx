// Inline text in the reader's language, where `backticked` spans render as code and [text](/page#anchor) as a link.
import { tx } from '../app/texts';

let seq = 0;

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
const CODE_LINK = /\[`([^`]+)`\]\(([^)\s]+)\)/g;

interface Part {
  id: number;
  text: string;
  code: boolean;
  href: string;
}

/** Splits "text with `code`, [a link](/page#anchor) and [`a linked name`](/page)" into keyed parts for rendering. */
function parts(text: string): Part[] {
  // With its two groups, split() gives: text, name, address, text …
  const pieces = text.split(CODE_LINK);
  const out: Part[] = [];
  for (let at = 0; at < pieces.length; at += 3) {
    out.push(...plainParts(pieces[at]));
    if (at + 2 < pieces.length) out.push({ id: ++seq, text: pieces[at + 1], code: true, href: pieces[at + 2] });
  }
  return out;
}

function plainParts(text: string): Part[] {
  return text.split('`').flatMap((t, i) => {
    if (i % 2 === 1) return [{ id: ++seq, text: t, code: true, href: '' }];
    // With its two groups, split() gives: text, link text, address, text …
    const pieces = t.split(LINK);
    const out = [];
    for (let at = 0; at < pieces.length; at += 3) {
      out.push({ id: ++seq, text: pieces[at], code: false, href: '' });
      if (at + 2 < pieces.length) out.push({ id: ++seq, text: pieces[at + 1], code: false, href: pieces[at + 2] });
    }
    return out;
  });
}

/** A text of the site that may hold inline code and links, in the reader's language. */
export function Rich(props: { text: string }) {
  return (
    <span>
      {parts(tx(props.text)).map((p) =>
        p.code && p.href ? (
          <a key={p.id} rel="router" href={p.href}>
            <code>{p.text}</code>
          </a>
        ) : p.code ? (
          <code key={p.id}>{p.text}</code>
        ) : p.href.startsWith('http') ? (
          <a key={p.id} href={p.href}>
            {p.text}
          </a>
        ) : p.href ? (
          <a key={p.id} rel="router" href={p.href}>
            {p.text}
          </a>
        ) : (
          <span key={p.id}>{p.text}</span>
        ),
      )}
    </span>
  );
}
