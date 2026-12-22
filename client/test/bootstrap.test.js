import { describe, expect, it } from 'vitest';
import { intervalMedie } from '../src/bootstrap.js';

describe('intervalMedie', () => {
  it('pentru valori egale, media si intervalul sunt acea valoare', () => {
    expect(intervalMedie([5, 5, 5, 5], 100)).toEqual({ medie: 5, minim: 5, maxim: 5 });
  });

  it('media este in interiorul intervalului', () => {
    const { medie, minim, maxim } = intervalMedie([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(medie).toBe(5.5);
    expect(minim).toBeLessThan(medie);
    expect(maxim).toBeGreaterThan(medie);
  });

  it('INVARIANTA: aceleasi date dau exact acelasi rezultat', () => {
    const valori = Array.from({ length: 500 }, (_, i) => i * 1.5);
    expect(intervalMedie(valori)).toEqual(intervalMedie(valori));
  });
});
