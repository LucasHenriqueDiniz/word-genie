import React, { useMemo, useState } from 'react';

interface SimpleSolverProps {
  words: string[];
  game: 'gartic' | 'guess-the-build';
  placeholder?: string;
  accent?: 'blue' | 'orange';
  label?: string;
}

export default function SimpleSolver({
  words,
  game,
  placeholder = 'Enter pattern (e.g., __a____)',
  accent = 'blue',
  label = 'Word pattern'
}: SimpleSolverProps) {
  const [pattern, setPattern] = useState('');
  const [copiedWord, setCopiedWord] = useState<string | null>(null);
  const cleanPattern = pattern.trim().toLowerCase();

  const matches = useMemo(() => {
    if (!cleanPattern) return [];

    return words
      .filter(word => {
        const normalizedWord = word.toLowerCase();
        if (normalizedWord.length !== cleanPattern.length) return false;
        for (let i = 0; i < cleanPattern.length; i++) {
          if (cleanPattern[i] !== '_' && cleanPattern[i] !== normalizedWord[i]) {
            return false;
          }
        }
        return true;
      })
      .slice(0, 200);
  }, [cleanPattern, words]);

  const accentClasses = accent === 'orange'
    ? {
        ring: 'focus-within:border-orange-400',
        pill: 'bg-orange-100 text-orange-800',
        result: 'bg-orange-50 border-orange-200 text-orange-950 hover:bg-orange-100 hover:border-orange-300',
      }
    : {
        ring: 'focus-within:border-blue-400',
        pill: 'bg-blue-100 text-blue-800',
        result: 'bg-blue-50 border-blue-200 text-blue-950 hover:bg-blue-100 hover:border-blue-300',
      };

  const copyWord = async (word: string) => {
    await navigator.clipboard.writeText(word);
    setCopiedWord(word);
    window.setTimeout(() => setCopiedWord(null), 1200);
  };

  return (
    <div data-game={game} className="w-full">
      <div
        className={`flex items-center gap-3 rounded-2xl border-2 border-slate-200 bg-white px-5 py-4 shadow-md transition-colors focus-within:shadow-lg sm:px-7 sm:py-5 ${accentClasses.ring}`}
      >
        <svg className="h-7 w-7 flex-none text-slate-400 sm:h-8 sm:w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
        </svg>
        <input
          type="text"
          value={pattern}
          onChange={(event) => setPattern(event.target.value.toLowerCase())}
          placeholder={placeholder}
          autoFocus
          aria-label={label}
          className="min-w-0 flex-1 bg-transparent font-mono text-2xl font-bold tracking-widest text-slate-950 outline-none placeholder:text-slate-300 sm:text-3xl"
        />
        <span className={`hidden flex-none items-center rounded-full px-3 py-1.5 text-sm font-bold sm:inline-flex ${accentClasses.pill}`}>
          {words.length.toLocaleString()}
        </span>
        {pattern && (
          <button
            type="button"
            onClick={() => setPattern('')}
            aria-label="Clear pattern"
            className="flex-none rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <p className="mt-3 px-1 text-sm text-slate-500">
        Use <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono font-bold text-slate-700">_</code> for hidden letters
        {game === 'guess-the-build' ? ', spaces count for multi-word themes' : ''}.
      </p>

      {cleanPattern && (
        <div className="mt-6">
          {matches.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center">
              <p className="font-bold text-slate-700">No matches for "{cleanPattern}"</p>
              <p className="mt-1 text-sm text-slate-500">Try replacing an uncertain letter with an underscore.</p>
            </div>
          ) : (
            <>
              <p className="mb-3 px-1 text-sm font-bold text-slate-500">
                {matches.length} match{matches.length !== 1 ? 'es' : ''}
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {matches.map((word) => (
                  <button
                    key={word}
                    type="button"
                    onClick={() => copyWord(word)}
                    className={`min-h-14 rounded-xl border px-3 py-3 text-center font-black uppercase tracking-wide transition ${accentClasses.result}`}
                    title="Click to copy"
                  >
                    <span className="block truncate">{copiedWord === word ? 'Copied' : word}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
