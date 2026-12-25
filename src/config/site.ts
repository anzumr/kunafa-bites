/** Every fact about the business lives here. Leave a value null until it is confirmed: whatever depends on it stays hidden. */
export type Site = {
  name: string; tagline: string;
  /** false keeps search engines away while the site is only a proposal. Set to true when the owner launches it. */
  launched: boolean;
  /** Where the truck parks, as people would say it. */
  spot: string | null; city: string;
  subway: string | null;
  /** What Google Maps should look for when someone asks for directions. */
  mapsQuery: string;
  phone: string | null;
  /** On the 24-hour clock; 24 is midnight. */
  hours: { open: number; close: number } | null;
  order: { label: string; href: string } | null;
  press: { text: string; href: string } | null;
  /** Plain profile addresses: no tracking codes after the name. */
  social: { name: 'Instagram' | 'TikTok'; handle: string; href: string }[];
  /** The video in src/assets/video/truck.mp4. `by` is credited under it. */
  film: { by: string | null; length: string } | null;
};

export const site: Site = {
  name: 'Kunafa Bites',
  tagline: 'Sweet treats, NYC streets',
  launched: false,
  // Listings disagree on the number: 22-06 31st St (The Infatuation) or 22-11 31st St (Grubhub). Ask the owner, then add it here.
  spot: '31st St, by the Astoria–Ditmars Blvd stop', city: 'Astoria, NY 11105',
  subway: 'N and W trains, last stop',
  mapsQuery: 'Kunafa Bites, 31st St, Astoria, NY 11105',
  phone: '(917) 353-1876', // from Apple Maps
  hours: { open: 12, close: 24 }, // Grubhub's pickup hours; The Infatuation also says until midnight
  order: { label: 'Order on Grubhub', href: 'https://www.grubhub.com/restaurant/kunafa-bites-22-11-31st-street-astoria/15033720' },
  press: { text: 'One of The Infatuation’s best new dishes in NYC, 2026', href: 'https://www.theinfatuation.com/new-york/guides/best-new-dishes-nyc-2026' },
  social: [
    { name: 'Instagram', handle: '@kunafabites2025', href: 'https://www.instagram.com/kunafabites2025/' },
    { name: 'TikTok', handle: '@kunafa.bites', href: 'https://www.tiktok.com/@kunafa.bites' },
  ],
  film: { by: null, length: '0:57' }, // find out who filmed it and credit them here
};

const clock = (h: number) => (h % 24 === 0 ? 'midnight' : h === 12 ? 'noon' : `${h % 12} ${h < 12 ? 'AM' : 'PM'}`);
export const times = (h: { open: number; close: number }) => `${clock(h.open)} to ${clock(h.close)}`;
export const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
export const telHref = (phone: string) => `tel:+1${phone.replace(/\D/g, '')}`;
export const mapHref = (s: Site) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.mapsQuery)}`;

/** What search engines and maps read about the truck (schema.org). Opening days are not confirmed, so hours are left out here. */
export const business = (s: Site) => {
  const [addressLocality, region = ''] = s.city.split(', '), [addressRegion, postalCode] = region.split(' ');
  return {
    '@context': 'https://schema.org', '@type': 'FoodEstablishment', name: s.name, slogan: s.tagline, servesCuisine: ['Palestinian', 'Middle Eastern', 'Desserts'],
    ...(s.phone && { telephone: telHref(s.phone).slice(4) }),
    ...(s.social.length && { sameAs: s.social.map(p => p.href) }),
    ...(s.spot && { address: { '@type': 'PostalAddress', streetAddress: s.spot.split(',')[0], addressLocality, addressRegion, postalCode, addressCountry: 'US' } }),
  };
};
