/**
 * The board on the truck. Prices are in cents; an empty list means the board shows none, and the page then shows none either.
 * `pic` is a drawing in src/art/desserts.js. `who` is the painted neighbor holding the price balloon, as on the board.
 */
export type Item = { name: string; text: string; cents: number[]; pic: string; who: string };

export const star: Item = {
  name: 'Nablus kunafa', cents: [], pic: 'kunafa', who: 'thobe',
  text: 'Shredded phyllo pressed over golden grassfed ghee, oozing with sweet melted cheese and soaked in syrup. A true delicacy from Nablus, Palestine.',
};
export const items: Item[] = [
  { name: 'Nablus kunafa', cents: [], pic: 'kunafa', who: 'thobe', text: 'Crisp phyllo, melted sweet cheese and syrup. Any sauce, and ice cream if you like.' },
  { name: 'Kunafa roll', cents: [400], pic: 'roll', who: 'kid', text: 'Thin strands of kunafa wrapped around rich clotted cream, soaked in syrup.' },
  { name: 'Dubai chocolate', cents: [800], pic: 'dubai', who: 'shirtRed', text: 'Creamy pistachio and shredded kataifi inside a homemade chocolate bar.' },
  { name: 'Baklava', cents: [500], pic: 'baklava', who: 'turban', text: '24 paper-thin layers brushed with grassfed butter, in homemade syrup. Almonds, walnuts or mixed nuts.' },
  { name: 'Tres leches', cents: [1000, 500], pic: 'leches', who: 'hijabRed', text: 'Airy sponge soaked in three milks, with whipped cream and any sauce you like.' },
  { name: 'Basbousa', cents: [500], pic: 'basbousa', who: 'abaya', text: 'Syrup-soaked semolina cake, baked slowly until golden. Clotted cream (the chef’s pick) or almonds.' },
  { name: 'Rice pudding', cents: [700], pic: 'pudding', who: 'shirtGreen', text: 'Short-grain rice in sweet vanilla milk. Add any sauce.' },
  { name: 'Swiss roll', cents: [600], pic: 'swiss', who: 'hijabGreen', text: 'Soft sponge rolled around homemade whipped cream.' },
];
export const combos: Item[] = [
  { name: 'Bedford Ave Special', cents: [1500], pic: 'bedford', who: 'gold', text: 'A seasonal signature drink and a Nablus kunafa topped with ice cream.' },
  { name: 'Fantastic Four', cents: [1700], pic: 'four', who: 'shirtCream', text: 'Rice pudding, a kunafa roll, basbousa and baklava.' },
  { name: 'Pistachio Lovers', cents: [2100], pic: 'pistachio', who: 'shirtGreen', text: 'Pistachio tres leches, pistachio baklava and a pistachio latte.' },
];
/** Colours and crumbs for each are in src/scene/kunafa.js. */
export const sauces = [{ id: 'lotus', name: 'Lotus' }, { id: 'pistachio', name: 'Pistachio' }, { id: 'nutella', name: 'Nutella' }, { id: 'oreo', name: 'Oreo' }, { id: 'kinder', name: 'Kinder' }];
export const boxes = [{ name: 'Small', rings: 2 }, { name: 'Medium', rings: 3 }, { name: 'Large', rings: 4 }];
export const alsoAsk = 'Ask at the window about cookies, seasonal specials, the rotating ice cream menu and signature drinks.';

export const money = (cents: number) => `$${cents % 100 ? (cents / 100).toFixed(2) : cents / 100}`;
/** What to say at the window. */
export const orderLine = (sauce: string | null, iceCream: boolean) => {
  const extras = [sauce && `${sauce === 'Pistachio' ? 'pistachio' : sauce} sauce`, iceCream && 'ice cream'].filter(Boolean);
  return `One Nablus kunafa${extras.length ? ` with ${extras.join(' and ')}` : ', just as it is'}, please.`;
};
