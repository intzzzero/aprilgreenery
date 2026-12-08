// Steam store links. A link exists only once the store page is live for a signed-out
// visitor (`steamStoreLive`), and it always carries the UTM parameters Steamworks reports on.
import { ui } from '../config';
import type { Game } from './content';

export type SteamPlacement = 'home_featured' | 'game_detail';

export function steamLink(game: Game, placement: SteamPlacement) {
  const { steamStoreLive, steamAppId, steamAction, status, slug } = game.data;
  if (!steamStoreLive || !steamAppId) return undefined;

  const url = new URL(`https://store.steampowered.com/app/${steamAppId}/`);
  url.searchParams.set('utm_source', 'aprilgreenery.com');
  url.searchParams.set('utm_medium', 'web');
  url.searchParams.set('utm_campaign', `${slug}_launch`);
  url.searchParams.set('utm_content', placement);

  const action = steamAction ?? (status === 'released' ? 'buy' : 'wishlist');
  return { href: url.href, label: ui.steam[action] };
}
