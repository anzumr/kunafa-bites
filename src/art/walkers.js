// The mural's neighbors standing still, for the price balloons on the board.
import { legs, people } from './things.js';
export function standing(who) {
  const L = legs[who], shoe = x => `<path d="M${x - 6},-8h11q9,1 10,7.500h-21z" fill="${L.shoe}"/>`;
  return (L.leg ? `<path d="M-5,${L.hip}L-9,-9" stroke="${L.back}" stroke-width="${L.w}" stroke-linecap="round"/><path d="M5,${L.hip}L9,-9" stroke="${L.leg}" stroke-width="${L.w}" stroke-linecap="round"/>` : '') + shoe(-9) + shoe(9) + people[who]();
}
