import { useState, useRef, useEffect } from 'react';
import { Wand2, Settings, Undo2, Zap, ZapOff } from 'lucide-react';
import { AutoFormatOptions, AUTO_OPTION_LABELS } from '../utils/autoFormatter';

interface AutoModeControlProps {
  options: AutoFormatOptions;
  onOptionsChange: (options: AutoFormatOptions) => void;
  onFormatNow: () => void;
  onUndo: () => void;
  canUndo: boolean;
  liveMode: boolean;
  onToggleLiveMode: () => void;
  disabled?: boolean;
}

export default function AutoModeControl({
  options,
  onOptionsChange,
  onFormatNow,
  onUndo,
  canUndo,
  liveMode,
  onToggleLiveMode,
  disabled,
}: AutoModeControlProps) {
  const [showSettings, setShowSettings] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showSettings) return;
    const handler = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setShowSettings(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showSettings]);

  const toggleOption = (key: keyof AutoFormatOptions) => {
    onOptionsChange({ ...options, [key]: !options[key] });
  };

  return (
    <div className="flex items-center justify-between gap-2 p-2.5 bg-white border border-blue-200 rounded-lg">
      <div className="flex items-center gap-2 min-w-0">
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <div className="w-7 h-7 bg-blue-600 rounded-md flex items-center justify-center">
            <Wand2 size={14} className="text-white" />
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold text-gray-900 leading-tight">Auto Format</p>
            <p className="text-[10px] text-gray-500 leading-tight">
              {liveMode ? 'Formatting as you pause' : 'One-click smart formatting'}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {canUndo && (
          <button
            onClick={onUndo}
            title="Undo auto-format"
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
          >
            <Undo2 size={12} />
            <span className="hidden sm:inline">Undo</span>
          </button>
        )}

        <button
          onClick={onToggleLiveMode}
          title={liveMode ? 'Disable live auto-format' : 'Enable live auto-format'}
          className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
            liveMode
              ? 'bg-green-100 text-green-700 hover:bg-green-200'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {liveMode ? <Zap size={12} /> : <ZapOff size={12} />}
          <span className="hidden sm:inline">Live</span>
        </button>

        <div className="relative" ref={settingsRef}>
          <button
            onClick={() => setShowSettings((s) => !s)}
            title="Auto-format settings"
            className={`flex items-center justify-center w-8 h-8 rounded-md transition-colors ${
              showSettings
                ? 'bg-gray-200 text-gray-900'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Settings size={14} />
          </button>

          {showSettings && (
            <div className="absolute right-0 top-full mt-2 w-72 bg-white border border-gray-200 rounded-lg shadow-xl z-50 overflow-hidden">
              <div className="px-3 py-2 border-b border-gray-100 bg-gray-50">
                <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                  Smart detection
                </p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Choose what Auto Format should detect
                </p>
              </div>
              <div className="py-1 max-h-80 overflow-y-auto">
                {(Object.keys(AUTO_OPTION_LABELS) as (keyof AutoFormatOptions)[]).map((key) => {
                  const { label, hint } = AUTO_OPTION_LABELS[key];
                  const checked = options[key];
                  return (
                    <button
                      key={key}
                      onClick={() => toggleOption(key)}
                      className="w-full flex items-start gap-3 px-3 py-2 hover:bg-gray-50 transition-colors text-left"
                    >
                      <div
                        className={`mt-0.5 w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-colors ${
                          checked
                            ? 'bg-blue-600 border-blue-600'
                            : 'border-gray-300 bg-white'
                        }`}
                      >
                        {checked && (
                          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                            <path
                              d="M1.5 5L4 7.5L8.5 2.5"
                              stroke="white"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-gray-900">{label}</p>
                        <p className="text-[11px] text-gray-500 leading-snug">{hint}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={onFormatNow}
          disabled={disabled}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
            disabled
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'
          }`}
        >
          <Wand2 size={12} />
          <span>Auto-format</span>
        </button>
      </div>
    </div>
  );
}
