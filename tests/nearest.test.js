// UNIT TESTS: plain functions in, plain values out.
// Run once:          npm test
// Re-run on save:    npm run test:watch
import { describe, it, expect } from 'vitest';
import { distanceMiles, findNearest } from '../src/lib/nearest.js';

const boston = { lat: 42.3601, lon: -71.0589 };
const newYork = { lat: 40.7128, lon: -74.006 };

describe('distanceMiles', () => {
  it('is zero from a place to itself', () => {
    expect(distanceMiles(boston, boston)).toBe(0);
  });

  it('is about 190 miles from Boston to New York', () => {
    // toBeCloseTo(value, -1) means "within about 5 miles"
    expect(distanceMiles(boston, newYork)).toBeCloseTo(190, -1);
  });

  it('gives the same answer in both directions', () => {
    expect(distanceMiles(boston, newYork)).toBeCloseTo(distanceMiles(newYork, boston));
  });
});

describe('findNearest', () => {
  // Small, made-up data makes the expected answer obvious.
  const sites = [
    { name: 'Far', lat: 0, lon: 0 },
    { name: 'Near', lat: 42.4, lon: -71.1 },
    { name: 'Middle', lat: 40.7, lon: -74.0 },
  ];

  it('returns sites sorted nearest first', () => {
    const names = findNearest(sites, boston).map((s) => s.name);
    expect(names).toEqual(['Near', 'Middle', 'Far']);
  });

  it('returns only as many as requested', () => {
    expect(findNearest(sites, boston, 2)).toHaveLength(2);
  });

  it('adds a miles property to each result', () => {
    const [first] = findNearest(sites, boston);
    expect(first.miles).toBeGreaterThan(0);
    expect(first.miles).toBeLessThan(10);
  });

  it('does not change the original array', () => {
    const copy = structuredClone(sites);
    findNearest(sites, boston);
    expect(sites).toEqual(copy);
  });
});
