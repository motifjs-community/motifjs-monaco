/** A color in sRGB: the channels from 0 to 255, the alpha from 0 to 1. */
export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

const HEX = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const FUNCTION = /^(rgba?|color)\(([^)]*)\)$/i;

/**
 * Reads a color as a browser writes a computed one (`rgb(1, 2, 3)`, `rgba(1, 2, 3, 0.5)`, `rgb(1 2 3 / 50%)`,
 * `color(srgb 0.1 0.2 0.3 / 0.5)`) or as a token gives it (`#abc`, `#aabbcc`, `#aabbccdd`). `null` for anything else:
 * the engine keeps its own color there.
 */
export function parseColor(text: string): Rgba | null {
  const value = text.trim().toLowerCase();
  if (!value) return null;
  if (value === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  const hex = HEX.exec(value);
  if (hex) return fromHex(hex[1]);
  const call = FUNCTION.exec(value);
  if (!call) return null;
  const [channels, alpha] = call[2].split('/');
  const parts = channels.split(/[\s,]+/).filter(Boolean);
  if (call[1] === 'color') {
    if (parts.shift() !== 'srgb' || parts.length !== 3) return null;
    const [r, g, b] = parts.map((part) => share(part) * 255);
    return checked({ r, g, b, a: alpha === undefined ? 1 : share(alpha) });
  }
  // The comma form carries the alpha as a fourth value.
  if (parts.length !== 3 && parts.length !== 4) return null;
  const [r, g, b] = parts.slice(0, 3).map((part) => (part.endsWith('%') ? (parseFloat(part) / 100) * 255 : parseFloat(part)));
  const a = alpha !== undefined ? share(alpha) : parts.length === 4 ? share(parts[3]) : 1;
  return checked({ r, g, b, a });
}

/** `color` as the engine takes one: `#rrggbb`, with the alpha after it when it is not opaque. */
export function toHex(color: Rgba): string {
  const pair = (value: number) => Math.round(Math.max(0, Math.min(255, value))).toString(16).padStart(2, '0');
  return `#${pair(color.r)}${pair(color.g)}${pair(color.b)}${color.a < 1 ? pair(color.a * 255) : ''}`;
}

/** `color` drawn over `under`, as one opaque color: what a see-through color looks like on a ground. */
export function over(color: Rgba, under: Rgba): Rgba {
  const mix = (top: number, bottom: number) => top * color.a + bottom * (1 - color.a);
  return { r: mix(color.r, under.r), g: mix(color.g, under.g), b: mix(color.b, under.b), a: 1 };
}

/** `color` let through by `share` of what it was. */
export function faded(color: Rgba, share: number): Rgba {
  return { ...color, a: color.a * Math.max(0, Math.min(1, share)) };
}

/** Whether a ground of this color is a dark one: light text reads on it. */
export function isDark(color: Rgba): boolean {
  const linear = (value: number) => {
    const part = value / 255;
    return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(color.r) + 0.7152 * linear(color.g) + 0.0722 * linear(color.b) < 0.18;
}

function fromHex(digits: string): Rgba {
  const full = digits.length <= 4 ? [...digits].map((digit) => digit + digit).join('') : digits;
  const at = (index: number) => parseInt(full.slice(index, index + 2), 16);
  return { r: at(0), g: at(2), b: at(4), a: full.length === 8 ? at(6) / 255 : 1 };
}

/** A number from 0 to 1, written as one or as a percentage. */
function share(text: string): number {
  const value = text.trim();
  return value.endsWith('%') ? parseFloat(value) / 100 : parseFloat(value);
}

function checked(color: Rgba): Rgba | null {
  return [color.r, color.g, color.b, color.a].every(Number.isFinite) ? color : null;
}
