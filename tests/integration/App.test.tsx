// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '../../src/providers/ThemeProvider';
import { ToastProvider } from '../../src/providers/ToastProvider';

vi.mock('sheetgl', () => ({
  SheetGL: () => <div data-testid="mock-sheetgl" />,
}));
vi.mock('filemangl/style.css', () => ({}));
vi.mock('filemangl', () => ({
  DEFAULT_FILE_MANAGER_CONFIG: { theme: 'dark', defaultViewMode: 'large_icons' },
  I18nProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  FileManGL: () => <div data-testid="mock-filemangl" />,
}));

import { App } from '../../src/App';

describe('App Shell Integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  function renderAppAt(pathname: string) {
    window.history.pushState({}, '', pathname);
    return render(
      <ThemeProvider initialPreferences={{ mode: 'dark', webglEnabled: false }}>
        <ToastProvider>
          <App />
        </ToastProvider>
      </ThemeProvider>
    );
  }

  it('should render UXILandingPage when initialized at root path "/"', () => {
    renderAppAt('/');
    expect(screen.getByText('npm install truncgil-uxigl')).toBeDefined();
  });

  it('should render Dashboard Overview when initialized at "/dashboard/overview"', () => {
    renderAppAt('/dashboard/overview');
    expect(screen.getByText('uxigl-glass-compositor')).toBeDefined();
  });

  it('should render InteractivePlayground when initialized at "/components/inputs/button"', () => {
    renderAppAt('/components/inputs/button');
    expect(screen.getAllByText(/Button/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Route:/i).length).toBeGreaterThan(0);
  });

  it('should render ArchitectureDocsView when initialized at "/docs/getting-started"', () => {
    renderAppAt('/docs/getting-started');
    expect(screen.getAllByText(/npm install truncgil-uxigl/i).length).toBeGreaterThan(0);
  });

  it('should open CommandPalette via Ctrl+K and ThemeStudioDrawer via TopHeader button', () => {
    renderAppAt('/dashboard/overview');

    // Open CommandPalette via keyboard shortcut
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(screen.getByRole('dialog', { name: /Komut Paleti/i })).toBeDefined();

    // Close CommandPalette via Escape
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /Komut Paleti/i })).toBeNull();

    // Open ThemeStudioDrawer via TopHeader Tema button
    fireEvent.click(screen.getByText('Tema').closest('button') as HTMLButtonElement);
    expect(screen.getByText('uxiGL Tema Stüdyosu')).toBeDefined();
  });
});
