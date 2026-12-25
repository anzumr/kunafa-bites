/**
 * Who gets the opening: everyone who opens or refreshes the site, whatever their phone's settings, as on Mahmoud's Corner.
 * The one exception is a link straight to a part of the page (…/#menu): those people asked for the menu, so they get it.
 * The same rules run inline in <head> (Gate.astro) so the choice is made before first paint.
 */
export type Choice = { mode: 'play' | 'still'; /** Shown in the review bar (?debug) and sent with the `rest` event. */ why: string };
export function choose(o: { force: string | null; hash: string; arrival: string }): Choice {
  if (o.force === 'play') return { mode: 'play', why: '' };
  if (o.force === 'skip') return { mode: 'still', why: 'the address says skip' };
  if (o.arrival === 'navigate' && /^#(menu|case|boxes|find)$/.test(o.hash)) return { mode: 'still', why: 'the link goes to a part of the page' };
  return { mode: 'play', why: '' };
}
