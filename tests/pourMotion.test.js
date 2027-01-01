import { describe, expect, it } from 'vitest';
import { dropHeight, fallTime, fillFraction, fillTime, schedulePour } from '../src/three/pourMotion.js';

const recipe = { category: 'milkshake', flavor: 'strawberry', ice: 'regular', toppings: ['cream', 'choco'] };
const initial = schedulePour(null, recipe, 0);
const cubes = plan => plan.events.filter(e => e.type === 'ice');

describe('3D ingredient timing', () => {
  it('leaves room for extra fruit and five ice cubes inside the rim', () => {
    const plan = schedulePour(null, { ...recipe, ice: 'extra', toppings: ['fruit'] }, 0);
    const pieces = plan.events.filter(e => e.type === 'fruit' || e.type === 'ice');
    expect(pieces).toHaveLength(6);
    for (const [i, piece] of pieces.entries()) {
      expect(Math.hypot(piece.x, piece.z)).toBeLessThan(.72);
      for (const other of pieces.slice(0, i)) {
        expect(Math.hypot(piece.x - other.x, piece.z - other.z)).toBeGreaterThan(.48);
      }
    }
  });

  it('fills before contact, staggers cubes and pipes cream after the final impact', () => {
    const { events } = initial;
    expect(fillFraction(0)).toBe(0);
    expect(fillFraction(fillTime)).toBe(1);
    expect(events[0].at + fallTime).toBeGreaterThan(fillTime);
    expect(events.map(e => e.type)).toEqual(['flavor', 'ice', 'ice', 'ice', 'cream', 'choco']);
    expect(events.every((e, i) => i === 0 || e.at > events[i - 1].at)).toBe(true);
    expect(events[4].at).toBeGreaterThanOrEqual(events[3].at + fallTime);
  });

  it('reuses the original ice and cancels dropped selections on rapid edits', () => {
    const extra = schedulePour(initial, { ...recipe, ice: 'extra' }, 1);
    expect(cubes(extra)).toHaveLength(5);
    expect(cubes(extra).slice(0, 3)).toEqual(cubes(initial));
    const none = schedulePour(extra, { ...recipe, ice: 'none', toppings: [] }, 1.1);
    expect(none.events).toEqual(initial.events.slice(0, 1));
  });

  it('replays from an empty glass and resets when the base changes', () => {
    const replay = schedulePour(null, recipe, 9);
    expect(replay.events[0].at).toBeCloseTo(9 + initial.events[0].at);
    const next = schedulePour(replay, { ...recipe, category: 'coffee' }, 12);
    expect(next.start).toBe(12);
    expect(next.events.every(e => e.at >= 12)).toBe(true);
  });

  it('accelerates, submerges and settles at different levels for ice and pearls', () => {
    expect(dropHeight(fallTime / 2, 2, 1, true)).toBeCloseTo(1.5);
    expect(dropHeight(fallTime, 2, 1, true)).toBeCloseTo(0, 8);
    expect(dropHeight(fallTime + .1, 2, 1, true)).toBeLessThan(0);
    expect(dropHeight(4, 2, 1, true)).toBeCloseTo(0);
    expect(dropHeight(4, 2, 1, false)).toBeCloseTo(-1);
  });
});
