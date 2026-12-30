export const languages = {
  en: 'English',
  pt: 'Português',
  es: 'Español',
  fr: 'Français',
  it: 'Italiano',
} as const;

/** BCP 47 locale for each language (html lang, number/date formatting, hreflang). */
export const langLocales: Record<Lang, string> = {
  en: 'en-US',
  pt: 'pt-BR',
  es: 'es-ES',
  fr: 'fr-FR',
  it: 'it-IT',
};

export type Lang = keyof typeof languages;

export const defaultLang: Lang = 'en';

/** Detect the language of the current page from its URL. */
export function getLangFromUrl(url: URL): Lang {
  const [, first] = url.pathname.split('/');
  if (first && first !== defaultLang && first in languages) return first as Lang;
  return defaultLang;
}

/** Prefix a root-relative path with the language segment (default language stays unprefixed).
 * Always returns a trailing slash — Cloudflare Pages serves directories with one, so
 * slash-less links and hreflang alternates would 308-redirect. */
export function localizePath(path: string, lang: Lang): string {
  const p = lang === defaultLang ? path : path === '/' ? `/${lang}` : `/${lang}${path}`;
  return p.endsWith('/') ? p : `${p}/`;
}

/** Strip a language prefix from a pathname, returning the default-language path. */
export function stripLangPrefix(pathname: string): string {
  const [, first, ...rest] = pathname.split('/');
  if (first && first !== defaultLang && first in languages) {
    const stripped = `/${rest.join('/')}`;
    return stripped === '/' ? '/' : stripped.replace(/\/$/, '');
  }
  return pathname === '/' ? '/' : pathname.replace(/\/$/, '');
}

/** Pages that exist in every language (root-relative, default-language paths). */
export const localizedRoutes = ['/', '/games', '/games/gartic', '/games/guess-build', '/about', '/contact'];

/** Get the equivalent of the current pathname in another language (falls back to that language's home). */
export function switchLangPath(pathname: string, target: Lang): string {
  const base = stripLangPrefix(pathname);
  if (!localizedRoutes.includes(base)) return localizePath('/', target);
  return localizePath(base, target);
}
