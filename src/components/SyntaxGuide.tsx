const GUIDE_ITEMS = [
  { syntax: '**text**', result: 'Bold' },
  { syntax: '*text*', result: 'Italic' },
  { syntax: '***text***', result: 'Bold + Italic' },
  { syntax: '# Heading', result: 'H1 (UPPERCASE BOLD)' },
  { syntax: '## Heading', result: 'H2 (Bold)' },
  { syntax: '### Heading', result: 'H3 (small bold)' },
  { syntax: '- item', result: 'Bullet (•)' },
  { syntax: '1. item', result: 'Numbered list' },
];

export default function SyntaxGuide() {
  return (
    <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
      <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-2">
        Syntax Reference
      </p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1">
        {GUIDE_ITEMS.map(({ syntax, result }) => (
          <div key={syntax} className="flex items-center gap-2">
            <code className="text-xs bg-white border border-blue-100 px-1.5 py-0.5 rounded text-blue-600 font-mono whitespace-nowrap">
              {syntax}
            </code>
            <span className="text-xs text-gray-500 truncate">{result}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
