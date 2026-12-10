// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider, useTheme } from '../../src/providers/ThemeProvider';
import { generateThemeCssExport } from '../../src/core/services/ThemeEngineService';
import { defaultThemeStorageAdapter } from '../../src/core/services/StorageService';
import { SEED_PALETTES } from '../../src/core/tokens/designTokens';
import type { SeedPaletteId, UIDensity, RadiusScale } from '../../src/core/contracts/ThemeContract';

const ThemeIntegrationProbe: React.FC = () => {
  const {
    preferences,
    resolvedMode,
    setMode,
    setSeedPalette,
    setDensity,
    setRadiusScale,
    setFontScale,
  } = useTheme();

  return (
    <div>
      <span data-testid="resolved-mode">{resolvedMode}</span>
      <span data-testid="palette">{preferences.seedPalette}</span>
      <span data-testid="density">{preferences.density}</span>
      <span data-testid="radius">{preferences.radiusScale}</span>
      <span data-testid="font-scale">{preferences.fontScale}</span>
      <button type="button" onClick={() => setMode('light')}>
        Light
      </button>
      <button type="button" onClick={() => setMode('dark')}>
        Dark
      </button>
      {Object.keys(SEED_PALETTES).map((pId) => (
        <button
          key={pId}
          type="button"
          onClick={() => setSeedPalette(pId as SeedPaletteId)}
        >
          Palette:{pId}
        </button>
      ))}
      {(['compact', 'comfortable', 'spacious'] as UIDensity[]).map((d) => (
        <button key={d} type="button" onClick={() => setDensity(d)}>
          Density:{d}
        </button>
      ))}
      {(['sharp', 'squircle', 'pill'] as RadiusScale[]).map((r) => (
        <button key={r} type="button" onClick={() => setRadiusScale(r)}>
          Radius:{r}
        </button>
      ))}
      <button type="button" onClick={() => setFontScale(115)}>
        FontScale:115
      </button>
    </div>
  );
};

describe('Theme System End-to-End Integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-density');
    document.documentElement.removeAttribute('data-radius');
  });

  it('should apply CSS variables and data attributes across all seed palettes and dark/light modes', () => {
    render(
      <ThemeProvider initialPreferences={{ mode: 'dark', seedPalette: 'ocean' }}>
        <ThemeIntegrationProbe />
      </ThemeProvider>
    );

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(
      document.documentElement.style.getPropertyValue('--uxu-primary')
    ).toBeTruthy();

    // Switch through every palette and verify non-empty primary token
    Object.keys(SEED_PALETTES).forEach((pId) => {
      fireEvent.click(screen.getByRole('button', { name: `Palette:${pId}` }));
      expect(screen.getByTestId('palette').textContent).toBe(pId);
      const primary = document.documentElement.style.getPropertyValue('--uxu-primary');
      expect(primary).toMatch(/^#/);
    });

    // Switch to light mode
    fireEvent.click(screen.getByRole('button', { name: 'Light' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('should apply density, radius scale, and font scale tokens and generate valid CSS export', () => {
    render(
      <ThemeProvider initialPreferences={{ mode: 'dark' }}>
        <ThemeIntegrationProbe />
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Density:compact' }));
    expect(screen.getByTestId('density').textContent).toBe('compact');

    fireEvent.click(screen.getByRole('button', { name: 'Radius:pill' }));
    expect(screen.getByTestId('radius').textContent).toBe('pill');

    fireEvent.click(screen.getByRole('button', { name: 'FontScale:115' }));
    expect(screen.getByTestId('font-scale').textContent).toBe('115');

    // Verify localStorage persistence via defaultThemeStorageAdapter
    const parsed = defaultThemeStorageAdapter.loadPreferences();
    expect(parsed).not.toBeNull();
    expect(parsed!.density).toBe('compact');
    expect(parsed!.radiusScale).toBe('pill');
    expect(parsed!.fontScale).toBe(115);

    // Verify CSS export contains no undefined/NaN leaks
    const css = generateThemeCssExport(parsed!, 'dark');
    expect(css).toContain(':root');
    expect(css).toContain('--uxu-primary:');
    expect(css).not.toContain('undefined');
    expect(css).not.toContain('NaN');
  });
});
