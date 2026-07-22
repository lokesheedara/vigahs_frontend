import '@testing-library/jest-dom';
import { afterEach } from 'vitest';

// Global test utilities can be added here

// Clean up after each test
afterEach(() => {
  // Clean up any DOM modifications
  document.body.innerHTML = '';
});
