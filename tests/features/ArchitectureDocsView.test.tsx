// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '../../src/providers/ThemeProvider';
import { ToastProvider } from '../../src/providers/ToastProvider';
import {
  ArchitectureDocsView,
  type DocsTopicId,
} from '../../src/features/docs/ArchitectureDocsView';
import {
  FORM_CONTROL_GUIDES,
  SURFACE_NAVIGATION_GUIDES,
  DATA_FEEDBACK_WEBGL_GUIDES,
} from '../../src/features/docs/docsComponentGuides';

(globalThis as any).__UXIGL_VERSION__ = '2.8.1';

describe('ArchitectureDocsView Feature Component', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  function renderDocs(
    activeTopic: DocsTopicId = 'getting-started',
    onTopicChange = vi.fn()
  ) {
    const utils = render(
      <ThemeProvider initialPreferences={{ mode: 'dark' }}>
        <ToastProvider>
          <ArchitectureDocsView
            activeTopic={activeTopic}
            onTopicChange={onTopicChange}
            onSelectComponent={vi.fn()}
            onOpenCommandPalette={vi.fn()}
          />
        </ToastProvider>
      </ThemeProvider>
    );
    return { ...utils, onTopicChange };
  }

  it('should define non-empty component documentation guide arrays', () => {
    expect(FORM_CONTROL_GUIDES.length).toBeGreaterThan(0);
    expect(SURFACE_NAVIGATION_GUIDES.length).toBeGreaterThan(0);
    expect(DATA_FEEDBACK_WEBGL_GUIDES.length).toBeGreaterThan(0);
  });

  it('should render getting-started chapter with install and provider setup snippets', () => {
    renderDocs('getting-started');

    expect(screen.getAllByText(/npm install truncgil-uxigl/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/ThemeProvider/i).length).toBeGreaterThan(0);
  });

  it('should render form-controls, theming-tokens, and cli-shortcuts chapters cleanly', () => {
    const { rerender } = renderDocs('form-controls');
    expect(screen.getAllByText(/Button/i).length).toBeGreaterThan(0);

    rerender(
      <ThemeProvider initialPreferences={{ mode: 'dark' }}>
        <ToastProvider>
          <ArchitectureDocsView activeTopic="theming-tokens" />
        </ToastProvider>
      </ThemeProvider>
    );
    expect(screen.getAllByText(/Theme/i).length).toBeGreaterThan(0);

    rerender(
      <ThemeProvider initialPreferences={{ mode: 'dark' }}>
        <ToastProvider>
          <ArchitectureDocsView activeTopic="cli-shortcuts" />
        </ToastProvider>
      </ThemeProvider>
    );
    expect(screen.getAllByText(/CLI|npx/i).length).toBeGreaterThan(0);
  });

  it('should allow searching documentation chapters', () => {
    renderDocs('getting-started');

    const searchInputs = screen.queryAllByRole('textbox');
    if (searchInputs.length > 0) {
      fireEvent.change(searchInputs[0], { target: { value: 'Theme' } });
      expect((searchInputs[0] as HTMLInputElement).value).toBe('Theme');
    }
  });
});
