import { useMemo, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface LanguageOption {
  code: string;
  label: string;
  words: string[];
  /** Number shown to the visitor, when `words` also holds other spellings. */
  count?: number;
}

export interface SolverText {
  words: string;
  use: string;
  helper: string;
  helperGtb: string;
  example: string;
  match: string;
  matches: string;
  noMatches: string;
  tryReplacing: string;
  clickToCopy: string;
  copied: string;
}

const defaultText: SolverText = {
  words: 'words',
  use: 'Use',
  helper: 'for hidden letters',
  helperGtb: 'spaces for multi-word themes',
  example: 'Example',
  match: 'match',
  matches: 'matches',
  noMatches: 'No matches for',
  tryReplacing: 'Try replacing an uncertain letter with an underscore.',
  clickToCopy: 'Click to copy',
  copied: '✓ Copied',
};

interface SimpleSolverProps {
  languages: LanguageOption[];
  game: 'gartic' | 'guess-the-build';
  placeholder?: string;
  accent?: 'blue' | 'orange';
  label?: string;
  example?: { pattern: string; word: string };
  text?: Partial<SolverText>;
  /** Dictionary selected on load (language code); falls back to the first one. */
  defaultLangCode?: string;
  /** BCP 47 locale for number formatting, e.g. 'en-US' or 'pt-BR'. */
  locale?: string;
}

export default function SimpleSolver({
  languages,
  game,
  placeholder = 'Enter pattern (e.g., __a____)',
  accent = 'blue',
  label = 'Word pattern',
  example,
  text: textOverrides,
  defaultLangCode,
  locale = 'en-US'
}: SimpleSolverProps) {
  const text = { ...defaultText, ...textOverrides };
  const initialLangIndex = Math.max(0, languages.findIndex((lang) => lang.code === defaultLangCode));
  const [pattern, setPattern] = useState('');
  const [copiedWord, setCopiedWord] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [activeLangIndex, setActiveLangIndex] = useState(initialLangIndex);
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
    ? { text: 'text-tertiary', bg: 'bg-tertiary', bgLight: 'bg-tertiary/10', border: 'border-tertiary', ring: 'focus-within:border-tertiary', gradient: 'from-tertiary/5', hoverBgLight: 'hover:bg-tertiary/10', hoverBorder: 'hover:border-on-surface' }
    : { text: 'text-primary', bg: 'bg-primary', bgLight: 'bg-primary/10', border: 'border-primary', ring: 'focus-within:border-primary', gradient: 'from-primary/5', hoverBgLight: 'hover:bg-primary/10', hoverBorder: 'hover:border-on-surface' };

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
              className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold transition-all duration-150 ${
                i === activeLangIndex
                  ? `border-on-surface ${accentColors.bg} text-white shadow-[3px_3px_0_#0b1c30]`
                  : 'border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:border-on-surface hover:text-on-surface'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div
        className={`relative rounded-3xl border-2 border-on-surface bg-surface-container-lowest px-6 py-5 shadow-[8px_8px_0_#0b1c30] transition-shadow duration-200 focus-within:shadow-[10px_10px_0_#0b1c30] sm:px-10 sm:py-7`}
      >
        <div className="mb-4 flex items-center justify-between text-xs">
          <span className="font-mono font-bold uppercase tracking-widest text-on-surface-variant">{label}</span>
          <span className={`hidden -rotate-2 rounded-full border-2 border-on-surface ${accentColors.bgLight} ${accentColors.text} px-2.5 py-0.5 font-bold shadow-[2px_2px_0_#0b1c30] sm:inline-block`}>
            {(languages[activeLangIndex]?.count ?? words.length).toLocaleString(locale)} {text.words}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div
            className={`grid h-12 w-12 flex-none place-items-center rounded-2xl border-2 border-on-surface ${accentColors.bgLight} ${accentColors.text} shadow-[2px_2px_0_#0b1c30] sm:h-14 sm:w-14`}
          >
            <svg className="h-6 w-6 sm:h-7 sm:w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
            </svg>
          </div>

          <input
            ref={inputRef}
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value.toLowerCase())}
            placeholder={placeholder}
            aria-label={label}
            className="min-w-0 flex-1 bg-transparent font-mono text-2xl font-bold tracking-[0.15em] text-on-surface outline-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-on-surface/25 sm:text-4xl"
            autoComplete="off"
            spellCheck="false"
          />

          {pattern && (
            <button
              onClick={() => setPattern('')}
              className={`flex-none rounded-full p-2 ${accentColors.text} transition ${accentColors.hoverBgLight}`}
              aria-label="Clear"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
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
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.02, duration: 0.15 }}
                    className={`grid h-10 w-10 place-items-center rounded-lg font-mono text-lg font-bold uppercase sm:h-12 sm:w-12 sm:text-xl ${
                      char !== '_' && char !== ' '
                        ? `${accentColors.bgLight} ${accentColors.text} border-2 border-on-surface shadow-[2px_2px_0_#0b1c30]`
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
      </div>

      {/* Helper text */}
      <div className="mt-4 text-center text-sm text-on-surface-variant">
        <p>
          {text.use} <code className={`rounded ${accentColors.bgLight} px-1.5 py-0.5 font-mono font-bold ${accentColors.text}`}>_</code> {text.helper}
          {game === 'guess-the-build' ? ` · ${text.helperGtb}` : ''}
        </p>
        {example && (
          <p className="mt-1.5 text-xs text-on-surface-variant/70">
            {text.example}: <code className="rounded bg-surface-container px-1.5 py-0.5 font-mono font-bold">{example.pattern}</code>
            {' '}&rarr;{' '}
            <span className="font-semibold">{example.word}</span>
          </p>
        )}
      </div>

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
                <p className="text-lg font-bold text-on-surface">{text.noMatches} "{cleanPattern}"</p>
                <p className="mt-1 text-sm text-on-surface-variant">{text.tryReplacing}</p>
              </motion.div>
            ) : (
              <>
                <div className="mb-4 flex items-center justify-center gap-3">
                  <span className={`inline-flex -rotate-1 items-center gap-1.5 rounded-full border-2 border-on-surface ${accentColors.bg} px-4 py-1.5 text-sm font-bold text-white shadow-[3px_3px_0_#0b1c30]`}>
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    {matches.length} {matches.length !== 1 ? text.matches : text.match}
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
                      className={`group relative min-h-16 overflow-hidden rounded-2xl border-2 border-outline-variant bg-surface-container-lowest px-3 py-4 text-center transition-all ${accentColors.hoverBgLight} ${accentColors.hoverBorder} hover:shadow-[4px_4px_0_#0b1c30]`}
                      title={text.clickToCopy}
                    >
                      <span className="block truncate font-mono text-base font-extrabold uppercase tracking-wider text-on-surface transition-colors group-hover:text-on-surface sm:text-lg">
                        {copiedWord === word ? text.copied : word}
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
