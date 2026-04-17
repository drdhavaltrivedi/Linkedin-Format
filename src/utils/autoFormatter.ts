export interface AutoFormatOptions {
  detectHeading: boolean;
  detectBullets: boolean;
  emphasizeNumbers: boolean;
  emphasizeCaps: boolean;
  italicizeQuotes: boolean;
  detectSectionHeaders: boolean;
  addDividerBeforeCTA: boolean;
  boldKeyPhrases: boolean;
}

export const DEFAULT_AUTO_OPTIONS: AutoFormatOptions = {
  detectHeading: true,
  detectBullets: true,
  emphasizeNumbers: true,
  emphasizeCaps: true,
  italicizeQuotes: true,
  detectSectionHeaders: true,
  addDividerBeforeCTA: true,
  boldKeyPhrases: true,
};

export const AUTO_OPTION_LABELS: Record<keyof AutoFormatOptions, { label: string; hint: string }> = {
  detectHeading: { label: 'Detect title', hint: 'Turn the opening line into a bold heading' },
  detectBullets: { label: 'Detect lists', hint: 'Convert short consecutive lines into bullets' },
  emphasizeNumbers: { label: 'Bold metrics', hint: 'Bold numbers, percentages, and currency' },
  emphasizeCaps: { label: 'Bold CAPS', hint: 'Bold all-caps words used for emphasis' },
  italicizeQuotes: { label: 'Italic quotes', hint: 'Italicize text inside quotation marks' },
  detectSectionHeaders: { label: 'Section headers', hint: 'Lines ending with ":" become subheadings' },
  addDividerBeforeCTA: { label: 'Smart divider', hint: 'Add a divider before hashtags or CTAs' },
  boldKeyPhrases: { label: 'Key phrases', hint: 'Bold phrases like "The result:" or "Takeaway:"' },
};

const KEY_PHRASES = [
  'the result',
  'the takeaway',
  'takeaway',
  'the bottom line',
  'bottom line',
  'the lesson',
  'key insight',
  'pro tip',
  'remember',
  'important',
  "here's the thing",
  "here's why",
  "here's what",
];

const CTA_PATTERNS = [
  /^what do you think/i,
  /^let me know/i,
  /^share your/i,
  /^comment below/i,
  /^drop a comment/i,
  /^i'?d love to hear/i,
  /^agree\?/i,
  /^thoughts\?/i,
  /^your turn/i,
];

function isHashtagBlock(text: string): boolean {
  const words = text.trim().split(/\s+/);
  if (words.length === 0) return false;
  const hashtagCount = words.filter((w) => w.startsWith('#')).length;
  return hashtagCount / words.length > 0.6;
}

function isCTA(text: string): boolean {
  const trimmed = text.trim();
  return CTA_PATTERNS.some((re) => re.test(trimmed));
}

function processInline(text: string, options: AutoFormatOptions): string {
  let result = text;

  if (options.italicizeQuotes) {
    result = result.replace(/[\u201C\u201D"]([^\u201C\u201D"\n]{2,120})[\u201C\u201D"]/g, (_, inner) => {
      if (inner.includes('*')) return `"${inner}"`;
      return `*${inner}*`;
    });
  }

  if (options.emphasizeCaps) {
    result = result.replace(/(?<![*\w])([A-Z]{3,}(?:\s[A-Z]{2,})?)(?![*\w])/g, (match) => {
      if (/^(HTTP|HTTPS|URL|API|CEO|CTO|CFO|COO|AI|ML|UX|UI|SEO|B2B|B2C|SaaS)$/i.test(match)) {
        return `**${match}**`;
      }
      return `**${match}**`;
    });
  }

  if (options.emphasizeNumbers) {
    result = result.replace(
      /(?<![*\w])(\$\d[\d,]*(?:\.\d+)?[kKmMbB]?|\d+(?:\.\d+)?%|\b\d+x\b|\b\d{1,3}(?:,\d{3})+\b|\b\d{4,}\b)(?![*\w])/g,
      (match) => {
        if (match.length < 2) return match;
        return `**${match}**`;
      }
    );
  }

  if (options.boldKeyPhrases) {
    for (const phrase of KEY_PHRASES) {
      const re = new RegExp(`(^|\\s)(${phrase})(:|\\b)`, 'gi');
      result = result.replace(re, (_, pre, matched, post) => {
        if (result.includes(`**${matched}`)) return `${pre}${matched}${post}`;
        return `${pre}**${matched}${post === ':' ? ':' : ''}**${post === ':' ? '' : post}`;
      });
    }
  }

  result = result.replace(/\*{4,}/g, '**');
  return result;
}

function looksLikeList(lines: string[]): boolean {
  if (lines.length < 2) return false;
  const avgLen = lines.reduce((s, l) => s + l.length, 0) / lines.length;
  if (avgLen > 110) return false;

  const shortAndSimilar = lines.every((l) => l.length < 160);
  if (!shortAndSimilar) return false;

  const endsWithPunct = lines.filter((l) => /[.!?]$/.test(l)).length;
  if (endsWithPunct / lines.length > 0.7) return false;

  return lines.length >= 3 || lines.every((l) => l.length < 60);
}

function normalizeList(lines: string[]): { marker: 'number' | 'bullet'; items: string[] } {
  const numbered = lines.every((l) => /^\d+[.)]\s*/.test(l));
  if (numbered) {
    return {
      marker: 'number',
      items: lines.map((l) => l.replace(/^\d+[.)]\s*/, '')),
    };
  }
  return {
    marker: 'bullet',
    items: lines.map((l) => l.replace(/^[-*\u2022\u25C6\u25B8\u2192\u2713\u2726]\s*/, '')),
  };
}

export function autoFormat(raw: string, options: AutoFormatOptions = DEFAULT_AUTO_OPTIONS): string {
  if (!raw.trim()) return raw;

  const normalized = raw.replace(/\r\n/g, '\n').trim();
  const blocks = normalized.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);

  const out: string[] = [];

  blocks.forEach((block, idx) => {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);

    const alreadyMarked = lines.every((l) =>
      /^(\d+[.)]\s|[-*\u2022\u25C6\u25B8\u2192\u2713\u2726]\s)/.test(l)
    );

    if (options.detectBullets && (alreadyMarked || looksLikeList(lines))) {
      const { marker, items } = normalizeList(lines);
      const processed = items.map((i) => processInline(i, options));
      if (marker === 'number') {
        out.push(processed.map((it, i) => `${i + 1}. ${it}`).join('\n'));
      } else {
        out.push(processed.map((it) => `- ${it}`).join('\n'));
      }
      return;
    }

    if (lines.length === 1) {
      const line = lines[0];

      if (/^#{1,3}\s/.test(line)) {
        out.push(line);
        return;
      }

      if (options.detectHeading && idx === 0 && line.length < 110 && !/[.!]$/.test(line)) {
        out.push(`## ${processInline(line.replace(/^#+\s*/, ''), options)}`);
        return;
      }

      if (
        options.detectSectionHeaders &&
        line.endsWith(':') &&
        line.length < 80 &&
        line.length > 3
      ) {
        const inner = line.slice(0, -1);
        out.push(`### ${processInline(inner, options)}:`);
        return;
      }

      if (
        options.detectHeading &&
        line.endsWith('?') &&
        line.length < 80 &&
        idx > 0 &&
        idx < blocks.length - 1
      ) {
        out.push(`### ${processInline(line, options)}`);
        return;
      }
    }

    const processedLines = lines.map((l) => processInline(l, options));
    out.push(processedLines.join('\n'));
  });

  if (options.addDividerBeforeCTA && out.length >= 2) {
    const lastIdx = out.length - 1;
    const last = out[lastIdx];
    if (isHashtagBlock(last) || isCTA(last)) {
      const prev = out[lastIdx - 1];
      const prevIsDivider = /^[\u2500\u2550\u2501\u2261\u25AC\u2022\s\u25C6]+$/.test(prev.trim());
      if (!prevIsDivider) {
        out.splice(lastIdx, 0, '──────────────────');
      }
    } else {
      const secondToLast = out[lastIdx - 1];
      if (secondToLast && (isHashtagBlock(secondToLast) || isCTA(secondToLast))) {
        const prev = out[lastIdx - 2];
        if (prev) {
          const prevIsDivider = /^[\u2500\u2550\u2501\u2261\u25AC\u2022\s\u25C6]+$/.test(prev.trim());
          if (!prevIsDivider) {
            out.splice(lastIdx - 1, 0, '──────────────────');
          }
        }
      }
    }
  }

  return out.join('\n\n');
}
