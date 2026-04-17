import { useState } from 'react';
import { Linkedin, Sparkles } from 'lucide-react';
import TextEditor from './components/TextEditor';
import LinkedInPreview from './components/LinkedInPreview';
import SyntaxGuide from './components/SyntaxGuide';
import { AutoFormatOptions, DEFAULT_AUTO_OPTIONS } from './utils/autoFormatter';

const RAW_TEMPLATES: { label: string; content: string }[] = [
  {
    label: 'Raw draft',
    content: `Excited to share some big news

After 6 months of dedicated work our team launched something special

Here is what we accomplished
Launched 3 new product features ahead of schedule
Increased user retention by 40%
Grew the team from 5 to 12 amazing people

What I learned along the way:
Consistency beats intensity
Clear communication is everything
Feedback should be embraced

If you are working on something ambitious drop a comment below

#Leadership #ProductManagement #Growth`,
  },
];

const TEMPLATES: { label: string; content: string }[] = [
  {
    label: 'Achievement post',
    content: `## Excited to share some big news!

After ***6 months*** of dedicated work, our team has achieved something remarkable.

Here's what we accomplished:
- Launched **3 new product features** ahead of schedule
- Increased user retention by **40%**
- Grew the team from 5 to 12 amazing people

### What I learned along the way:

1. *Consistency beats intensity* — showing up every day matters more than big bursts of effort
2. **Clear communication** is the foundation of every high-performing team
3. Embrace feedback early and often

──────────────────

If you're working on something ambitious, I'd love to hear about it. Drop a comment below!

#Leadership #ProductManagement #Growth`,
  },
  {
    label: 'Thought leadership',
    content: `## The single most underrated skill in business?

***Listening.***

Not nodding along. Not waiting for your turn to speak.

*Actually listening.*

Here's why it matters more than most people realize:

1. **You learn what people actually need** — not what you assume they need
2. **Trust builds faster** — people can tell when they're truly heard
3. **Better decisions get made** — because they're based on real information, not assumptions

──────── ◆ ────────

The leaders I admire most in my career were the ones who made me feel like the most important person in the room.

That's a superpower worth developing.

What's a skill you think is criminally underrated? I'd love to know. 👇

#Leadership #Communication #CareerGrowth`,
  },
  {
    label: 'Job announcement',
    content: `## I'm thrilled to announce that I've joined **Acme Corp** as *Senior Product Manager*!

This has been an incredible journey — from learning to code as a teenager to leading product teams at scale.

### Why I chose this role:

- **Mission-driven company** focused on real impact
- A team of *brilliant, kind humans* who challenge each other to grow
- The opportunity to build products used by millions

### A huge thank you to:

Everyone who supported me along the way — my mentors, teammates, and family.

──────────────────

If you're a fellow PM or working in tech, let's connect! I'm always happy to chat, share experiences, or simply grab a virtual coffee.

Here's to the next chapter. 🚀

#NewJob #ProductManagement #Grateful`,
  },
];

const ALL_TEMPLATES = [...RAW_TEMPLATES, ...TEMPLATES];

export default function App() {
  const [text, setText] = useState('');
  const [activeTemplate, setActiveTemplate] = useState<string | null>(null);
  const [autoOptions, setAutoOptions] = useState<AutoFormatOptions>(DEFAULT_AUTO_OPTIONS);
  const [liveAutoMode, setLiveAutoMode] = useState(false);

  const loadTemplate = (label: string, content: string) => {
    setText(content);
    setActiveTemplate(label);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 sm:h-14 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0">
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Linkedin size={16} className="text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-gray-900 leading-tight">
                LinkedIn Formatter
              </h1>
              <p className="text-xs text-gray-500 leading-tight">
                Write once. Format beautifully.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-hide w-full sm:w-auto">
            <span className="text-xs text-gray-500 hidden lg:block">Templates:</span>
            {ALL_TEMPLATES.map(({ label, content }) => (
              <button
                key={label}
                onClick={() => loadTemplate(label, content)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap flex-shrink-0 ${
                  activeTemplate === label
                    ? 'bg-blue-100 text-blue-700 border border-blue-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border border-transparent'
                }`}
              >
                <Sparkles size={10} />
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 flex flex-col gap-4">
        <SyntaxGuide />

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 lg:min-h-[580px]">
          <div className="flex flex-col h-[500px] lg:h-full">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Editor
              </h2>
              {text && (
                <button
                  onClick={() => { setText(''); setActiveTemplate(null); }}
                  className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex-1">
              <TextEditor
                value={text}
                onChange={setText}
                autoOptions={autoOptions}
                onAutoOptionsChange={setAutoOptions}
                liveAutoMode={liveAutoMode}
                onToggleLiveMode={() => setLiveAutoMode((v) => !v)}
              />
            </div>
          </div>

          <div className="flex flex-col h-full">
            <LinkedInPreview rawText={text} />
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-200 bg-white py-3">
        <p className="text-center text-xs text-gray-400">
          LinkedIn formatting uses Unicode characters — they render as rich text directly in LinkedIn posts.
        </p>
      </footer>
    </div>
  );
}
