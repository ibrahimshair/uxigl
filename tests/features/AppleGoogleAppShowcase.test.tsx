// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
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

import {
  AppleGoogleAppShowcase,
  type DashboardSubView,
} from '../../src/features/showcase/AppleGoogleAppShowcase';

describe('AppleGoogleAppShowcase Feature Component', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  function renderDashboard(activeSubView: DashboardSubView = 'overview') {
    return render(
      <ThemeProvider initialPreferences={{ mode: 'dark' }}>
        <ToastProvider>
          <AppleGoogleAppShowcase
            activeSubView={activeSubView}
            onSubViewChange={vi.fn()}
            onSelectComponent={vi.fn()}
            sidebarVariant="stacked-vertical"
            onSidebarVariantChange={vi.fn()}
          />
        </ToastProvider>
      </ThemeProvider>
    );
  }

  it('should render overview dashboard with deployment status rows', () => {
    renderDashboard('overview');

    expect(screen.getByText('uxigl-glass-compositor')).toBeDefined();
    expect(screen.getAllByText(/Deniz Kaya/i).length).toBeGreaterThan(0);
  });

  it('should render SheetGL in crm-orders sub-view and FileManGL in file-manager sub-view', () => {
    const { rerender } = renderDashboard('crm-orders');
    expect(screen.getByTestId('mock-sheetgl')).toBeDefined();

    rerender(
      <ThemeProvider initialPreferences={{ mode: 'dark' }}>
        <ToastProvider>
          <AppleGoogleAppShowcase
            activeSubView="file-manager"
            onSubViewChange={vi.fn()}
          />
        </ToastProvider>
      </ThemeProvider>
    );
    expect(screen.getByTestId('mock-filemangl')).toBeDefined();
  });

  it('should render analytics and smart-cluster sub-views cleanly', () => {
    const { container, rerender } = renderDashboard('analytics');
    expect(container.querySelector('svg')).not.toBeNull();

    rerender(
      <ThemeProvider initialPreferences={{ mode: 'dark' }}>
        <ToastProvider>
          <AppleGoogleAppShowcase
            activeSubView="smart-cluster"
            onSubViewChange={vi.fn()}
          />
        </ToastProvider>
      </ThemeProvider>
    );
    expect(container.firstChild).not.toBeNull();
  });
});
