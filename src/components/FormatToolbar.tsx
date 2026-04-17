import { Bold, Italic, List, ListOrdered, Heading2, Minus, AlignLeft, Star } from 'lucide-react';
import { BULLET_STYLES, DIVIDERS, BulletStyle } from '../utils/linkedinFormatter';

interface FormatToolbarProps {
  onBold: () => void;
  onItalic: () => void;
  onBoldItalic: () => void;
  onBullet: (char: BulletStyle) => void;
  onNumbered: () => void;
  onHeading: (level: 1 | 2 | 3) => void;
  onDivider: (divider: string) => void;
  onClearFormatting: () => void;
}

export default function FormatToolbar({
  onBold,
  onItalic,
  onBoldItalic,
  onBullet,
  onNumbered,
  onHeading,
  onDivider,
  onClearFormatting,
}: FormatToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-1 p-2 bg-white border border-gray-200 rounded-lg shadow-sm">
      <ToolGroup label="Text">
        <ToolButton onClick={onBold} title="Bold (Ctrl+B)">
          <Bold size={15} />
        </ToolButton>
        <ToolButton onClick={onItalic} title="Italic (Ctrl+I)">
          <Italic size={15} />
        </ToolButton>
        <ToolButton onClick={onBoldItalic} title="Bold + Italic">
          <span className="font-bold italic text-xs leading-none">BI</span>
        </ToolButton>
      </ToolGroup>

      <Separator />

      <ToolGroup label="Headings">
        <ToolButton onClick={() => onHeading(1)} title="Heading 1 (UPPERCASE BOLD)">
          <span className="text-xs font-bold leading-none">H1</span>
        </ToolButton>
        <ToolButton onClick={() => onHeading(2)} title="Heading 2 (Bold)">
          <Heading2 size={15} />
        </ToolButton>
        <ToolButton onClick={() => onHeading(3)} title="Heading 3 (Small bold)">
          <span className="text-xs font-semibold leading-none">H3</span>
        </ToolButton>
      </ToolGroup>

      <Separator />

      <ToolGroup label="Lists">
        <div className="relative group">
          <ToolButton title="Bullet list">
            <List size={15} />
          </ToolButton>
          <div className="absolute top-full left-0 mt-1 hidden group-hover:flex flex-col bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-[120px] overflow-hidden">
            {BULLET_STYLES.map(({ label, char }) => (
              <button
                key={char}
                onClick={() => onBullet(char)}
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors text-left"
              >
                <span className="w-5 text-center">{char}</span>
                <span className="text-gray-500">{label}</span>
              </button>
            ))}
          </div>
        </div>

        <ToolButton onClick={onNumbered} title="Numbered list">
          <ListOrdered size={15} />
        </ToolButton>
      </ToolGroup>

      <Separator />

      <ToolGroup label="Dividers">
        <div className="relative group">
          <ToolButton title="Insert divider">
            <Minus size={15} />
          </ToolButton>
          <div className="absolute top-full left-0 mt-1 hidden group-hover:flex flex-col bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-[200px] overflow-hidden">
            {DIVIDERS.map((d) => (
              <button
                key={d}
                onClick={() => onDivider(d)}
                className="flex items-center px-3 py-2 text-xs text-gray-600 hover:bg-gray-50 transition-colors font-mono text-left truncate"
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </ToolGroup>

      <Separator />

      <ToolButton onClick={onClearFormatting} title="Clear all formatting">
        <AlignLeft size={15} />
      </ToolButton>
    </div>
  );
}

function ToolGroup({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-0.5" title={label}>
      {children}
    </div>
  );
}

function ToolButton({
  onClick,
  title,
  children,
}: {
  onClick?: () => void;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="flex items-center justify-center w-8 h-8 rounded text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
    >
      {children}
    </button>
  );
}

function Separator() {
  return <div className="w-px h-5 bg-gray-200 mx-0.5" />;
}
