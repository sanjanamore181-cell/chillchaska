import { iceById } from '../lib/drinks.js';

export const clamp = value => Math.max(0, Math.min(1, value));
export const fallTime = .52;
export const fillTime = 1.18;

// Reconcile individual pieces so changing the ice count does not drop existing
// cubes twice. All positions and impact locations are in glass-local coordinates.
export function schedulePour(previous, recipe, now) {
  const { category, flavor, ice, toppings } = recipe;
  const old = previous?.category === category ? previous : null;
  const start = old?.start ?? now;
  let next = Math.max(now, start + (category ? fillTime - .14 : 0));
  const events = [];
  function add(id, type, x, z, gap = .16) {
    const existing = old?.events.find(piece => piece.id === id);
    const at = existing?.at ?? next;
    events.push({ id, type, x, z, at });
    next = Math.max(next, at + gap);
  }
  if (flavor) add('flavor-' + flavor, 'flavor', -.13, .08, .48);
  const cubes = [[-.53, .04], [.52, .32], [-.03, -.56], [.04, .59], [-.52, -.46]];
  cubes.slice(0, iceById[ice]?.count ?? 0).forEach(([x, z], i) => add('ice-' + i, 'ice', x, z));
  if (toppings.includes('boba')) {
    for (let i = 0; i < 9; i++) add('boba-' + i, 'boba', .42 * Math.cos(i * 2.4), .4 * Math.sin(i * 2.4), .058);
  }
  if (toppings.includes('fruit')) add('fruit', 'fruit', -.46, .55);
  if (toppings.includes('cream')) {
    const last = events.at(-1);
    if (last) next = Math.max(next, last.at + fallTime);
    add('cream', 'cream', 0, 0, .9);
  }
  if (toppings.includes('mint')) add('mint', 'mint', -.33, -.18);
  for (const id of ['choco', 'berry', 'cinnamon', 'cocoa']) {
    if (toppings.includes(id)) add(id, id, 0, 0, .47);
  }
  return { category, start, events };
}

export function fillFraction(time) {
  return clamp((time - .24) / (fillTime - .24));
}

// Accelerate in air, then lose velocity to drag. Buoyant objects overshoot
// the surface and return to it. Pearls continue down to the floor.
export function dropHeight(age, distance, sink, buoyant) {
  if (age < fallTime) return distance * (1 - clamp(age / fallTime) ** 2);
  const t = age - fallTime;
  if (!buoyant) return -sink * (1 - Math.exp(-5 * t));
  return -.29 * Math.exp(-5.3 * t) * Math.sin(15 * t);
}
