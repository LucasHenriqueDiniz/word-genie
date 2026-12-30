// The address and name of each Gartic theme, per language. Keys are the theme keys of gartic-real.json.
import type { Lang } from '../i18n/utils';

export interface GarticTheme {
  slug: string;
  /** Name as in a heading. */
  name: string;
  /** Name in the middle of a sentence, when it differs from `name`. */
  inline?: string;
}

export const garticThemes: Record<Lang, Record<string, GarticTheme>> = {
  en: {
    animals: { slug: 'animals', name: 'Animals' },
    cartoons: { slug: 'cartoons', name: 'Cartoons' },
    clashroyale: { slug: 'clash-royale', name: 'Clash Royale' },
    dota: { slug: 'dota-2', name: 'Dota 2' },
    flags: { slug: 'flags', name: 'Flags' },
    fnaf: { slug: 'fnaf', name: 'FNAF' },
    foods: { slug: 'foods', name: 'Foods' },
    games: { slug: 'video-games', name: 'Video games' },
    general: { slug: 'general', name: 'General' },
    halloween: { slug: 'halloween', name: 'Halloween' },
    harrypotter: { slug: 'harry-potter', name: 'Harry Potter' },
    jobs: { slug: 'jobs', name: 'Jobs' },
    logos: { slug: 'logos', name: 'Logos' },
    lol: { slug: 'lol', name: 'LoL' },
    marveldc: { slug: 'marvel-and-dc', name: 'Marvel and DC' },
    minecraft: { slug: 'minecraft', name: 'Minecraft' },
    movies: { slug: 'movies', name: 'Movies' },
    naruto: { slug: 'naruto', name: 'Naruto' },
    objects: { slug: 'objects', name: 'Objects' },
    pokemon: { slug: 'pokemon', name: 'Pokémon' },
    verbs: { slug: 'verbs', name: 'Verbs' },
  },
  pt: {
    animals: { slug: 'animais', name: 'Animais', inline: 'animais' },
    animes: { slug: 'animes', name: 'Animes', inline: 'animes' },
    bands: { slug: 'bandas', name: 'Bandas', inline: 'bandas' },
    cartoons: { slug: 'desenhos', name: 'Desenhos animados', inline: 'desenhos animados' },
    clashroyale: { slug: 'clash-royale', name: 'Clash Royale' },
    crazy: { slug: 'crazy', name: 'Crazy' },
    dota: { slug: 'dota-2', name: 'Dota 2' },
    flags: { slug: 'bandeiras', name: 'Bandeiras', inline: 'bandeiras' },
    fnaf: { slug: 'fnaf', name: 'FNAF' },
    foods: { slug: 'alimentos', name: 'Alimentos', inline: 'alimentos' },
    football: { slug: 'futebol', name: 'Futebol', inline: 'futebol' },
    fortnite: { slug: 'fortnite', name: 'Fortnite' },
    games: { slug: 'jogos', name: 'Jogos', inline: 'jogos' },
    general: { slug: 'geral', name: 'Geral', inline: 'geral' },
    halloween: { slug: 'halloween', name: 'Halloween' },
    harrypotter: { slug: 'harry-potter', name: 'Harry Potter' },
    jobs: { slug: 'profissoes', name: 'Profissões', inline: 'profissões' },
    logos: { slug: 'logos', name: 'Logos', inline: 'logos' },
    lol: { slug: 'lol', name: 'LoL' },
    marveldc: { slug: 'marvel-e-dc', name: 'Marvel e DC' },
    minecraft: { slug: 'minecraft', name: 'Minecraft' },
    movies: { slug: 'filmes', name: 'Filmes', inline: 'filmes' },
    naruto: { slug: 'naruto', name: 'Naruto' },
    objects: { slug: 'objetos', name: 'Objetos', inline: 'objetos' },
    personalities: { slug: 'personalidades', name: 'Personalidades', inline: 'personalidades' },
    pokemon: { slug: 'pokemon', name: 'Pokémon' },
    series: { slug: 'series', name: 'Séries', inline: 'séries' },
    verbs: { slug: 'verbos', name: 'Verbos', inline: 'verbos' },
  },
  es: {
    animals: { slug: 'animales', name: 'Animales', inline: 'animales' },
    foods: { slug: 'alimentos', name: 'Alimentos', inline: 'alimentos' },
    general: { slug: 'general', name: 'General', inline: 'general' },
    halloween: { slug: 'halloween', name: 'Halloween' },
    jobs: { slug: 'profesiones', name: 'Profesiones', inline: 'profesiones' },
    objects: { slug: 'objetos', name: 'Objetos', inline: 'objetos' },
    pokemon: { slug: 'pokemon', name: 'Pokémon' },
    verbs: { slug: 'verbos', name: 'Verbos', inline: 'verbos' },
  },
  fr: {
    animals: { slug: 'animaux', name: 'Animaux', inline: 'animaux' },
    foods: { slug: 'aliments', name: 'Aliments', inline: 'aliments' },
    general: { slug: 'general', name: 'Général', inline: 'général' },
    jobs: { slug: 'metiers', name: 'Métiers', inline: 'métiers' },
    objects: { slug: 'objets', name: 'Objets', inline: 'objets' },
    pokemon: { slug: 'pokemon', name: 'Pokémon' },
    verbs: { slug: 'verbes', name: 'Verbes', inline: 'verbes' },
  },
  it: {
    animals: { slug: 'animali', name: 'Animali', inline: 'animali' },
    foods: { slug: 'alimenti', name: 'Alimenti', inline: 'alimenti' },
    general: { slug: 'generale', name: 'Generale', inline: 'generale' },
    jobs: { slug: 'mestieri', name: 'Mestieri', inline: 'mestieri' },
    objects: { slug: 'oggetti', name: 'Oggetti', inline: 'oggetti' },
    pokemon: { slug: 'pokemon', name: 'Pokémon' },
    verbs: { slug: 'verbi', name: 'Verbi', inline: 'verbi' },
  },
};

/** Theme key behind a slug of one language. */
export function themeKeyOf(lang: Lang, slug: string): string | undefined {
  return Object.keys(garticThemes[lang]).find((key) => garticThemes[lang][key].slug === slug);
}

/** Static paths of one language's theme pages. */
export function themePaths(lang: Lang) {
  return Object.entries(garticThemes[lang]).map(([key, { slug }]) => ({
    params: { theme: slug },
    props: { themeKey: key },
  }));
}
