import { useState } from 'react';
import { Copy, Check, ThumbsUp, MessageSquare, Share2, Send } from 'lucide-react';
import { formatLinkedIn } from '../utils/linkedinFormatter';

interface LinkedInPreviewProps {
  rawText: string;
}

export default function LinkedInPreview({ rawText }: LinkedInPreviewProps) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(true);

  const formatted = formatLinkedIn(rawText);
  const lines = formatted.split('\n');
  const preview = lines.slice(0, 3).join('\n');
  const hasMore = lines.length > 3;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const el = document.createElement('textarea');
      el.value = formatted;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
          LinkedIn Preview
        </h3>
        <button
          onClick={handleCopy}
          disabled={!formatted.trim()}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            copied
              ? 'bg-green-500 text-white'
              : formatted.trim()
              ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? 'Copied!' : 'Copy to clipboard'}
        </button>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-full bg-gray-200 flex-shrink-0 flex items-center justify-center">
                <span className="text-gray-400 text-lg font-bold">Y</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 outline-none" contentEditable suppressContentEditableWarning>Your Name</p>
                <p className="text-xs text-gray-500 outline-none" contentEditable suppressContentEditableWarning>Your headline · 1st</p>
                <p className="text-xs text-gray-400 mt-0.5">Just now · <span className="inline-block">🌐</span></p>
              </div>
            </div>
          </div>

          <div className="px-4 pt-3 pb-2">
            {formatted.trim() ? (
              <div className="text-sm text-gray-900 leading-relaxed whitespace-pre-wrap break-words">
                {expanded ? formatted : preview}
                {hasMore && !expanded && (
                  <button
                    onClick={() => setExpanded(true)}
                    className="text-gray-500 hover:text-gray-700 ml-1 font-medium"
                  >
                    ...see more
                  </button>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-400 italic py-4 text-center">
                Your formatted post will appear here
              </p>
            )}
          </div>

          <div className="px-4 py-2 border-t border-gray-100">
            <div className="flex items-center justify-between text-xs text-gray-500 pb-2">
              <span>🤝 247 reactions</span>
              <span>38 comments · 12 reposts</span>
            </div>
            <div className="flex items-center justify-around pt-1">
              {[
                { icon: <ThumbsUp size={16} />, label: 'Like' },
                { icon: <MessageSquare size={16} />, label: 'Comment' },
                { icon: <Share2 size={16} />, label: 'Repost' },
                { icon: <Send size={16} />, label: 'Send' },
              ].map(({ icon, label }) => (
                <button
                  key={label}
                  className="flex items-center gap-1.5 text-xs text-gray-500 px-3 py-1.5 rounded hover:bg-gray-50 transition-colors"
                >
                  {icon}
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {formatted.trim() && (
          <div className="mt-3">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Raw formatted text
              </h4>
              <span className="text-xs text-gray-400">{formatted.length} chars</span>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 max-h-48 overflow-auto">
              <pre className="text-xs text-gray-600 whitespace-pre-wrap break-words font-mono">
                {formatted}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
