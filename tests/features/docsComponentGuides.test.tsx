// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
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

import {
  ComponentDocCard,
  FORM_CONTROL_GUIDES,
  SURFACE_NAVIGATION_GUIDES,
  DATA_FEEDBACK_WEBGL_GUIDES,
} from '../../src/features/docs/docsComponentGuides';

describe('docsComponentGuides & ComponentDocCard', () => {
  const allGuides = [
    ...FORM_CONTROL_GUIDES,
    ...SURFACE_NAVIGATION_GUIDES,
    ...DATA_FEEDBACK_WEBGL_GUIDES,
  ];

  it('should define unique IDs, non-empty propsTable, and valid code snippets for every guide', () => {
    const ids = new Set<string>();
    allGuides.forEach((g) => {
      expect(ids.has(g.id)).toBe(false);
      ids.add(g.id);
      expect(g.titleTr.length).toBeGreaterThan(0);
      expect(g.titleEn.length).toBeGreaterThan(0);
      expect(g.importStatement).toContain('import');
      expect(g.code.length).toBeGreaterThan(10);
      expect(g.propsTable.length).toBeGreaterThan(0);
    });
  });

  it('should render ComponentDocCard in TR and EN modes with live demo and props table', () => {
    const guide = FORM_CONTROL_GUIDES[0];
    const onOpenPlayground = vi.fn();

    const { rerender } = render(
      <ThemeProvider initialPreferences={{ mode: 'dark' }}>
        <ToastProvider>
          <ComponentDocCard
            guide={guide}
            isTR={true}
            onOpenPlayground={onOpenPlayground}
          />
        </ToastProvider>
      </ThemeProvider>
    );

    expect(screen.getByText(guide.titleTr)).toBeDefined();
    expect(screen.getByText(guide.summaryTr)).toBeDefined();

    // Switch to English
    rerender(
      <ThemeProvider initialPreferences={{ mode: 'dark' }}>
        <ToastProvider>
          <ComponentDocCard
            guide={guide}
            isTR={false}
            onOpenPlayground={onOpenPlayground}
          />
        </ToastProvider>
      </ThemeProvider>
    );

    expect(screen.getByText(guide.titleEn)).toBeDefined();
    expect(screen.getByText(guide.summaryEn)).toBeDefined();
  });

  it('should render every guide live demo without runtime errors', () => {
    allGuides.forEach((guide) => {
      const { container, unmount } = render(
        <ThemeProvider initialPreferences={{ mode: 'dark', webglEnabled: false }}>
          <ToastProvider>
            <div>{guide.renderLiveDemo()}</div>
          </ToastProvider>
        </ThemeProvider>
      );
      expect(container.firstChild).not.toBeNull();
      unmount();
    });
  });
});
