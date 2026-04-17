const BOLD_UPPER_START = 0x1d5d4;
const BOLD_LOWER_START = 0x1d5ee;
const BOLD_DIGIT_START = 0x1d7ec;

const ITALIC_UPPER_START = 0x1d608;
const ITALIC_LOWER_START = 0x1d622;

function charToBold(ch: string): string {
  const code = ch.charCodeAt(0);
  if (code >= 65 && code <= 90) return String.fromCodePoint(BOLD_UPPER_START + code - 65);
  if (code >= 97 && code <= 122) return String.fromCodePoint(BOLD_LOWER_START + code - 97);
  if (code >= 48 && code <= 57) return String.fromCodePoint(BOLD_DIGIT_START + code - 48);
  return ch;
}

function charToItalic(ch: string): string {
  const code = ch.charCodeAt(0);
  if (code >= 65 && code <= 90) return String.fromCodePoint(ITALIC_UPPER_START + code - 65);
  if (code >= 97 && code <= 122) return String.fromCodePoint(ITALIC_LOWER_START + code - 97);
  return ch;
}

function toBold(text: string): string {
  return [...text].map(charToBold).join('');
}

function toItalic(text: string): string {
  return [...text].map(charToItalic).join('');
}

export type BulletStyle = '•' | '◆' | '▸' | '✦' | '→' | '✓';

export const BULLET_STYLES: { label: string; char: BulletStyle }[] = [
  { label: 'Dot', char: '•' },
  { label: 'Diamond', char: '◆' },
  { label: 'Arrow', char: '▸' },
  { label: 'Star', char: '✦' },
  { label: 'Right', char: '→' },
  { label: 'Check', char: '✓' },
];

export const DIVIDERS = [
  '──────────────────',
  '══════════════════',
  '• • • • • • • • •',
  '──────── ◆ ────────',
  '▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬',
];

export function formatLinkedIn(raw: string): string {
  let result = raw;

  result = result.replace(/\*\*\*(.*?)\*\*\*/g, (_, text) => toBold(toItalic(text)));
  result = result.replace(/\*\*(.*?)\*\*/g, (_, text) => toBold(text));
  result = result.replace(/\*(.*?)\*/g, (_, text) => toItalic(text));

  result = result.replace(/^#{3}\s+(.+)$/gm, (_, text) => toBold(text.toUpperCase()));
  result = result.replace(/^#{2}\s+(.+)$/gm, (_, text) => toBold(text));
  result = result.replace(/^#{1}\s+(.+)$/gm, (_, text) => toBold(text.toUpperCase()));

  result = result.replace(/^\d+\.\s+(.+)$/gm, (match) => match);

  result = result.replace(/^[-*]\s+(.+)$/gm, (_, text) => `• ${text}`);

  return result;
}

export function wrapBold(text: string, start: number, end: number): string {
  return text.slice(0, start) + '**' + text.slice(start, end) + '**' + text.slice(end);
}

export function wrapItalic(text: string, start: number, end: number): string {
  return text.slice(0, start) + '*' + text.slice(start, end) + '*' + text.slice(end);
}

export function wrapBoldItalic(text: string, start: number, end: number): string {
  return text.slice(0, start) + '***' + text.slice(start, end) + '***' + text.slice(end);
}

export function insertAtCursor(
  text: string,
  insertion: string,
  start: number,
  end: number
): { text: string; cursor: number } {
  const newText = text.slice(0, start) + insertion + text.slice(end);
  return { text: newText, cursor: start + insertion.length };
}
