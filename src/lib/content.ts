// The one place that queries content. Pages import from here and never call
// getCollection() themselves, so the list, the detail routes and the sitemap all
// apply the same visibility rule.
import { getCollection, type CollectionEntry } from 'astro:content';
import { site, type Locale } from '../config';

export type Game = CollectionEntry<'games'>;

/** Public games in one locale: featured first, then by title. */
export async function getPublicGames(locale: Locale = site.defaultLocale): Promise<Game[]> {
  const games = await getCollection(
    'games',
    ({ data }) => data.visibility === 'public' && data.locale === locale,
  );
  const featured = games.filter((g) => g.data.featured);
  if (featured.length > 1) {
    throw new Error(
      `Only one featured game per locale; "${locale}" has ${featured.map((g) => g.data.slug).join(', ')}.`,
    );
  }
  return games.sort(
    (a, b) =>
      Number(b.data.featured) - Number(a.data.featured) || a.data.title.localeCompare(b.data.title),
  );
}

/** The game the home page leads with: the featured one, or the only one. */
export async function getFeaturedGame(locale: Locale = site.defaultLocale) {
  const games = await getPublicGames(locale);
  return games.find((g) => g.data.featured) ?? (games.length === 1 ? games[0] : undefined);
}

export const gamePath = (game: Game) => `/games/${game.data.slug}/`;
