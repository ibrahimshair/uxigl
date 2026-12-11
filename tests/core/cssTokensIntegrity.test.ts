import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const TOKENS_CSS_PATH = path.resolve(process.cwd(), 'src/styles/uxu-tokens.css');
const cssSource = fs.readFileSync(TOKENS_CSS_PATH, 'utf8');

describe('Master CSS Design Tokens & Stylesheet Integrity (uxu-tokens.css)', () => {
  it('should have balanced curly braces with no structural syntax corruption', () => {
    // Strip CSS block comments before counting braces
    const withoutComments = cssSource.replace(/\/\*[\s\S]*?\*\//g, '');
    const openCount = (withoutComments.match(/\{/g) || []).length;
    const closeCount = (withoutComments.match(/\}/g) || []).length;

    expect(openCount).toBeGreaterThan(100);
    expect(openCount).toBe(closeCount);
  });

  it('should define all core seed, semantic, geometry, 8pt grid, glass, and icon tokens in :root', () => {
    const requiredTokens = [
      '--uxu-primary',
      '--uxu-secondary',
      '--uxu-success',
      '--uxu-warning',
      '--uxu-danger',
      '--uxu-info',
      '--uxu-radius-xs',
      '--uxu-radius-sm',
      '--uxu-radius-md',
      '--uxu-radius-lg',
      '--uxu-radius-xl',
      '--uxu-radius-full',
      '--uxu-space-1',
      '--uxu-space-2',
      '--uxu-space-4',
      '--uxu-space-6',
      '--uxu-glass-blur',
      '--uxu-spring',
      '--uxu-font-sans',
      '--uxu-font-mono',
      '--uxu-icon-font-family',
      '--uxu-sidebar-width',
    ];

    requiredTokens.forEach((token) => {
      expect(cssSource).toContain(`${token}:`);
    });
  });

  it('should define both dark and light theme token scopes', () => {
    expect(cssSource).toMatch(/:root\[data-theme=['"]dark['"]\]/);
    expect(cssSource).toMatch(/:root\[data-theme=['"]light['"]\]/);
  });

  it('should define core component style selectors and reduced-motion accessibility support', () => {
    const requiredSelectors = [
      '.uxu-btn',
      '.uxu-card',
      '.uxu-input-box',
      '.uxu-modal',
      '.uxu-drawer-panel',
      '.uxu-sidebar',
      '.uxu-table',
      '.uxu-toast',
      '.uxu-tabs',
      '.uxu-segmented',
    ];

    requiredSelectors.forEach((selector) => {
      expect(cssSource).toContain(selector);
    });

    expect(cssSource).toMatch(/reduced-motion|data-reduced-motion/i);
  });
});
