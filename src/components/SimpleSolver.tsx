import { useMemo, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface LanguageOption {
  code: string;
  label: string;
  words: string[];
}

interface SimpleSolverProps {
  languages: LanguageOption[];
  game: 'gartic' | 'guess-the-build';
  placeholder?: string;
  accent?: 'blue' | 'orange';
  label?: string;
  example?: { pattern: string; word: string };
}

export default function SimpleSolver({
  languages,
  game,
  placeholder = 'Enter pattern (e.g., __a____)',
  accent = 'blue',
  label = 'Word pattern',
  example
}: SimpleSolverProps) {
  const [pattern, setPattern] = useState('');
  const [copiedWord, setCopiedWord] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [activeLangIndex, setActiveLangIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const cleanPattern = pattern.trim().toLowerCase();
  const words = languages[activeLangIndex]?.words ?? [];

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 300);
    return () => clearTimeout(t);
  }, []);

  const matches = useMemo(() => {
    if (!cleanPattern) return [];
    return words
      .filter(word => {
        const w = word.toLowerCase();
        if (w.length !== cleanPattern.length) return false;
        for (let i = 0; i < cleanPattern.length; i++) {
          if (cleanPattern[i] !== '_' && cleanPattern[i] !== ' ' && cleanPattern[i] !== w[i]) return false;
        }
        return true;
      })
      .slice(0, 200);
  }, [cleanPattern, words]);

  useEffect(() => {
    if (cleanPattern) setShowResults(true);
    else setShowResults(false);
  }, [cleanPattern]);

  const accentColors = accent === 'orange'
    ? { text: 'text-tertiary', bg: 'bg-tertiary', bgLight: 'bg-tertiary/10', border: 'border-tertiary', ring: 'focus-within:border-tertiary', glow: 'shadow-[0_0_30px_rgba(146,71,0,0.15)]', gradient: 'from-tertiary/5', hoverBgLight: 'hover:bg-tertiary/10', hoverBorder: 'hover:border-tertiary/40' }
    : { text: 'text-primary', bg: 'bg-primary', bgLight: 'bg-primary/10', border: 'border-primary', ring: 'focus-within:border-primary', glow: 'shadow-[0_0_30px_rgba(0,88,190,0.15)]', gradient: 'from-primary/5', hoverBgLight: 'hover:bg-primary/10', hoverBorder: 'hover:border-primary/40' };

  const copyWord = async (word: string) => {
    await navigator.clipboard.writeText(word);
    setCopiedWord(word);
    setTimeout(() => setCopiedWord(null), 1200);
  };

  const tiles = cleanPattern.split('');

  return (
    <div className="w-full">
      {/* Language switcher (only shown once there's more than one dictionary) */}
      {languages.length > 1 && (
        <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
          {languages.map((lang, i) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => setActiveLangIndex(i)}
              aria-pressed={i === activeLangIndex}
              className={`rounded-full border px-4 py-1.5 text-sm font-bold transition ${
                i === activeLangIndex
                  ? `${accentColors.border} ${accentColors.bgLight} ${accentColors.text}`
                  : 'border-outline-variant/40 bg-surface-container-lowest/70 text-on-surface-variant hover:border-outline-variant'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={`relative rounded-3xl border-2 border-outline-variant bg-surface-container-lowest/95 backdrop-blur-xl px-6 py-5 transition-all duration-300 ${accentColors.ring} ${accentColors.glow} focus-within:scale-[1.01] sm:px-10 sm:py-7`}
      >
        <div className="flex items-center gap-4">
          <motion.div
            animate={{ scale: cleanPattern ? 1 : 0.85 }}
            className={`grid h-12 w-12 flex-none place-items-center rounded-2xl ${accentColors.bgLight} ${accentColors.text} sm:h-14 sm:w-14`}
          >
            <svg className="h-6 w-6 sm:h-7 sm:w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
            </svg>
          </motion.div>

          <input
            ref={inputRef}
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value.toLowerCase())}
            placeholder={placeholder}
            aria-label={label}
            className="min-w-0 flex-1 bg-transparent font-mono text-2xl font-bold tracking-[0.15em] text-on-surface outline-none placeholder:text-on-surface/25 sm:text-4xl"
            autoComplete="off"
            spellCheck="false"
          />

          <div className="flex flex-none items-center gap-2">
            <span className={`hidden rounded-full ${accentColors.bgLight} ${accentColors.text} px-3 py-1.5 text-xs font-bold sm:inline-block`}>
              {words.length.toLocaleString()}
            </span>
            {pattern && (
              <button
                onClick={() => setPattern('')}
                className={`rounded-full p-2 ${accentColors.text} transition ${accentColors.hoverBgLight}`}
                aria-label="Clear"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Letter tiles preview */}
        <AnimatePresence>
          {cleanPattern && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-5 flex flex-wrap justify-center gap-1.5 sm:gap-2">
                {tiles.map((char, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: -10, rotateX: -90 }}
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    transition={{ delay: i * 0.03, duration: 0.3 }}
                    className={`grid h-10 w-10 place-items-center rounded-lg font-mono text-lg font-bold uppercase sm:h-12 sm:w-12 sm:text-xl ${
                      char !== '_' && char !== ' '
                        ? `${accentColors.bgLight} ${accentColors.text} border-2 ${accentColors.border}`
                        : 'border-2 border-dashed border-outline-variant text-on-surface/30'
                    }`}
                  >
                    {char === '_' ? '_' : char === ' ' ? '·' : char}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Helper text */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-4 text-center text-sm text-on-surface-variant"
      >
        <p>
          Use <code className={`rounded ${accentColors.bgLight} px-1.5 py-0.5 font-mono font-bold ${accentColors.text}`}>_</code> for hidden letters
          {game === 'guess-the-build' ? ' · spaces for multi-word themes' : ''}
        </p>
        {example && (
          <p className="mt-1.5 text-xs text-on-surface-variant/70">
            Example: <code className="rounded bg-surface-container px-1.5 py-0.5 font-mono font-bold">{example.pattern}</code>
            {' '}&rarr;{' '}
            <span className="font-semibold">{example.word}</span>
          </p>
        )}
      </motion.div>

      {/* Results */}
      <AnimatePresence>
        {showResults && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="mt-8 overflow-hidden"
          >
            {matches.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-2xl border-2 border-dashed border-outline-variant bg-surface-container-low/50 px-6 py-12 text-center"
              >
                <div className={`mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full ${accentColors.bgLight} ${accentColors.text}`}>
                  <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-lg font-bold text-on-surface">No matches for "{cleanPattern}"</p>
                <p className="mt-1 text-sm text-on-surface-variant">Try replacing an uncertain letter with an underscore.</p>
              </motion.div>
            ) : (
              <>
                <div className="mb-4 flex items-center justify-center gap-3">
                  <span className={`inline-flex items-center gap-1.5 rounded-full ${accentColors.bgLight} ${accentColors.text} px-4 py-1.5 text-sm font-bold`}>
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    {matches.length} match{matches.length !== 1 ? 'es' : ''}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                  {matches.map((word, i) => (
                    <motion.button
                      key={word}
                      initial={{ opacity: 0, y: 20, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ delay: Math.min(i * 0.02, 0.5), duration: 0.3, ease: 'easeOut' }}
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => copyWord(word)}
                      className={`group relative min-h-16 overflow-hidden rounded-2xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-4 text-center transition-colors ${accentColors.hoverBgLight} ${accentColors.hoverBorder}`}
                      title="Click to copy"
                    >
                      <span className="block truncate font-mono text-base font-extrabold uppercase tracking-wider text-on-surface transition-colors group-hover:text-on-surface sm:text-lg">
                        {copiedWord === word ? '✓ Copied' : word}
                      </span>
                      {copiedWord === word && (
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          className={`absolute bottom-0 left-0 h-1 w-full ${accentColors.bg}`}
                        />
                      )}
                    </motion.button>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
