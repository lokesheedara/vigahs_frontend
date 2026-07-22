import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

describe('Testing Framework Setup', () => {
  it('should run basic tests', () => {
    expect(true).toBe(true);
  });

  it('should support jest-dom matchers', () => {
    const element = document.createElement('div');
    element.textContent = 'Hello';
    document.body.appendChild(element);
    expect(element).toBeInTheDocument();
  });

  it('should support fast-check property-based testing', () => {
    fc.assert(
      fc.property(fc.integer(), fc.integer(), (a, b) => {
        return a + b === b + a; // Commutative property of addition
      })
    );
  });
});
