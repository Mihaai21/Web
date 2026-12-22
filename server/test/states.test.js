import { describe, expect, it } from 'vitest';
import { poateTrece } from '../src/states.js';

describe('starile unei analize', () => {
  it('permite doar drumul draft -> submitted -> approved sau rejected', () => {
    expect(poateTrece('draft', 'submitted')).toBe(true);
    expect(poateTrece('submitted', 'approved')).toBe(true);
    expect(poateTrece('submitted', 'rejected')).toBe(true);
  });

  it('nu permite aprobarea unei ciorne', () => {
    expect(poateTrece('draft', 'approved')).toBe(false);
  });

  it('nu permite iesirea din starile finale', () => {
    for (const stareNoua of ['draft', 'submitted', 'approved', 'rejected']) {
      expect(poateTrece('approved', stareNoua)).toBe(false);
      expect(poateTrece('rejected', stareNoua)).toBe(false);
    }
  });
});