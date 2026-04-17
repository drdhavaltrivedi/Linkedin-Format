import { useRef, useCallback, useEffect } from 'react';
import FormatToolbar from './FormatToolbar';
import AutoModeControl from './AutoModeControl';
import {
  wrapBold,
  wrapItalic,
  wrapBoldItalic,
  insertAtCursor,
  BulletStyle,
} from '../utils/linkedinFormatter';
import { autoFormat, AutoFormatOptions } from '../utils/autoFormatter';

interface TextEditorProps {
  value: string;
  onChange: (value: string) => void;
  autoOptions: AutoFormatOptions;
  onAutoOptionsChange: (options: AutoFormatOptions) => void;
  liveAutoMode: boolean;
  onToggleLiveMode: () => void;
}

export default function TextEditor({
  value,
  onChange,
  autoOptions,
  onAutoOptionsChange,
  liveAutoMode,
  onToggleLiveMode,
}: TextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preAutoRef = useRef<string | null>(null);
  const liveTimerRef = useRef<number | null>(null);

  const getSelection = () => {
    const el = textareaRef.current;
    if (!el) return { start: 0, end: 0 };
    return { start: el.selectionStart, end: el.selectionEnd };
  };

  const setFocusAndCursor = useCallback(
    (newText: string, cursor: number) => {
      onChange(newText);
      requestAnimationFrame(() => {
        const el = textareaRef.current;
        if (!el) return;
        el.focus();
        el.setSelectionRange(cursor, cursor);
      });
    },
    [onChange]
  );

  const handleBold = useCallback(() => {
    const { start, end } = getSelection();
    const newText = wrapBold(value, start, end);
    setFocusAndCursor(newText, end + 4);
  }, [value, setFocusAndCursor]);

  const handleItalic = useCallback(() => {
    const { start, end } = getSelection();
    const newText = wrapItalic(value, start, end);
    setFocusAndCursor(newText, end + 2);
  }, [value, setFocusAndCursor]);

  const handleBoldItalic = useCallback(() => {
    const { start, end } = getSelection();
    const newText = wrapBoldItalic(value, start, end);
    setFocusAndCursor(newText, end + 6);
  }, [value, setFocusAndCursor]);

  const handleBullet = useCallback(
    (char: BulletStyle) => {
      const { start } = getSelection();
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const prefix = `${char} `;
      const newText = value.slice(0, lineStart) + prefix + value.slice(lineStart);
      setFocusAndCursor(newText, start + prefix.length);
    },
    [value, setFocusAndCursor]
  );

  const handleNumbered = useCallback(() => {
    const { start } = getSelection();
    const linesBefore = value.slice(0, start).split('\n');
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    let num = 1;
    for (let i = linesBefore.length - 2; i >= 0; i--) {
      const match = linesBefore[i].match(/^(\d+)\.\s/);
      if (match) {
        num = parseInt(match[1]) + 1;
        break;
      }
    }
    const prefix = `${num}. `;
    const newText = value.slice(0, lineStart) + prefix + value.slice(lineStart);
    setFocusAndCursor(newText, start + prefix.length);
  }, [value, setFocusAndCursor]);

  const handleHeading = useCallback(
    (level: 1 | 2 | 3) => {
      const { start } = getSelection();
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const prefix = '#'.repeat(level) + ' ';
      const existingLine = value.slice(lineStart);
      const cleaned = existingLine.replace(/^#+\s/, '');
      const newText = value.slice(0, lineStart) + prefix + cleaned;
      setFocusAndCursor(newText, lineStart + prefix.length);
    },
    [value, setFocusAndCursor]
  );

  const handleDivider = useCallback(
    (divider: string) => {
      const { start } = getSelection();
      const { text, cursor } = insertAtCursor(value, '\n' + divider + '\n', start, start);
      setFocusAndCursor(text, cursor);
    },
    [value, setFocusAndCursor]
  );

  const handleClearFormatting = useCallback(() => {
    const cleaned = value
      .replace(/\*{1,3}(.*?)\*{1,3}/g, '$1')
      .replace(/^#{1,3}\s+/gm, '')
      .replace(/^[•◆▸✦→✓]\s/gm, '')
      .replace(/^\d+\.\s/gm, '');
    onChange(cleaned);
  }, [value, onChange]);

  const handleAutoFormat = useCallback(() => {
    if (!value.trim()) return;
    preAutoRef.current = value;
    const formatted = autoFormat(value, autoOptions);
    onChange(formatted);
  }, [value, autoOptions, onChange]);

  const handleUndoAuto = useCallback(() => {
    if (preAutoRef.current !== null) {
      onChange(preAutoRef.current);
      preAutoRef.current = null;
    }
  }, [onChange]);

  useEffect(() => {
    if (!liveAutoMode) {
      if (liveTimerRef.current) {
        window.clearTimeout(liveTimerRef.current);
        liveTimerRef.current = null;
      }
      return;
    }
    if (!value.trim()) return;

    if (liveTimerRef.current) {
      window.clearTimeout(liveTimerRef.current);
    }
    liveTimerRef.current = window.setTimeout(() => {
      const formatted = autoFormat(value, autoOptions);
      if (formatted !== value) {
        preAutoRef.current = value;
        onChange(formatted);
      }
    }, 1200);

    return () => {
      if (liveTimerRef.current) {
        window.clearTimeout(liveTimerRef.current);
      }
    };
  }, [value, liveAutoMode, autoOptions, onChange]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
      e.preventDefault();
      handleBold();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
      e.preventDefault();
      handleItalic();
    }
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'f' || e.key === 'F')) {
      e.preventDefault();
      handleAutoFormat();
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const { start, end } = getSelection();
      const { text, cursor } = insertAtCursor(value, '    ', start, end);
      setFocusAndCursor(text, cursor);
    }
  };

  return (
    <div className="flex flex-col h-full gap-2">
      <AutoModeControl
        options={autoOptions}
        onOptionsChange={onAutoOptionsChange}
        onFormatNow={handleAutoFormat}
        onUndo={handleUndoAuto}
        canUndo={preAutoRef.current !== null}
        liveMode={liveAutoMode}
        onToggleLiveMode={onToggleLiveMode}
        disabled={!value.trim()}
      />
      <FormatToolbar
        onBold={handleBold}
        onItalic={handleItalic}
        onBoldItalic={handleBoldItalic}
        onBullet={handleBullet}
        onNumbered={handleNumbered}
        onHeading={handleHeading}
        onDivider={handleDivider}
        onClearFormatting={handleClearFormatting}
      />
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={PLACEHOLDER}
        className="flex-1 w-full p-4 text-sm text-gray-800 bg-white border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono leading-relaxed placeholder:text-gray-400 placeholder:font-sans"
        spellCheck={false}
      />
    </div>
  );
}

const PLACEHOLDER = `Just write naturally. Then tap "Auto-format" and we'll do the rest.

We'll automatically detect:
  - Your opening line and turn it into a heading
  - Short consecutive lines and turn them into a clean bulleted list
  - Numbers, percentages and dollar amounts (like 40% or $5M) and bold them
  - Key phrases like "The result:" or "Takeaway:"
  - Hashtag and CTA sections, with a divider above them

Prefer manual control? Use the toolbar below or markdown syntax (**bold**, *italic*, ## Heading).`;
