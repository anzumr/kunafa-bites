import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { legs } from '../../src/art/things.js';
import { boxes, combos, inTheCase, items, money, orderLine, sauces, star } from '../../src/config/menu';
import { business, mapHref, site, telHref, times, type Site } from '../../src/config/site';

describe('the facts', () => {
  it('reads hours the way people say them', () => { expect(times({ open: 12, close: 24 })).toBe('noon to midnight'); expect(times({ open: 11, close: 22 })).toBe('11 AM to 10 PM'); });
  it('dials and maps', () => { expect(telHref('(917) 353-1876')).toBe('tel:+19173531876'); expect(mapHref(site)).toContain('Kunafa%20Bites'); });
  it('tells search engines only what is known', () => {
    expect(business(site)).toMatchObject({ name: 'Kunafa Bites', telephone: '+19173531876', address: { streetAddress: '31st St', addressLocality: 'Astoria', addressRegion: 'NY', postalCode: '11105' } });
    const bare: Site = { ...site, phone: null, spot: null }; expect(business(bare)).not.toHaveProperty('telephone'); expect(business(bare)).not.toHaveProperty('address');
  });
  it('has clean outside links', () => { for (const l of [site.order?.href, site.press?.href, ...site.social.map(s => s.href)]) if (l) expect(l).toMatch(/^https:\/\/[^?]+$/); });
});
describe('the menu', () => {
  it('has a photo for everything, and a neighbor for every price', () => { for (const pic of [...items, ...combos, ...inTheCase, ...boxes].map(i => i.pic).concat(star.styles.map(s => s.toLowerCase()))) expect(existsSync(`src/assets/food/${pic}.webp`), pic).toBe(true); for (const i of [...items, ...combos]) expect(Object.keys(legs), i.name).toContain(i.who); });
  it('matches the prices on the board', () => expect(Object.fromEntries([...items, ...combos].map(i => [i.name, i.cents.map(money).join(' ')]))).toEqual({
    'Nablus kunafa': '', 'Kunafa roll': '$4', 'Dubai chocolate': '$8', Baklava: '$5', 'Tres leches': '$10 $5', Basbousa: '$5', 'Rice pudding': '$7', 'Swiss roll': '$6', 'Bedford Ave Special': '$15', 'Fantastic Four': '$17', 'Pistachio Lovers': '$21' }));
  it('writes money', () => { expect(money(450)).toBe('$4.50'); expect(money(2100)).toBe('$21'); });
  it('says the order', () => { expect(orderLine('Crispy', null, false)).toBe('One crispy Nablus kunafa, please.'); expect(orderLine('Soft', 'Pistachio', true)).toBe('One soft Nablus kunafa with pistachio sauce and ice cream, please.'); expect(sauces).toHaveLength(5); });
});
