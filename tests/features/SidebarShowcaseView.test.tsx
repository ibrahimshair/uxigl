// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ToastProvider } from '../../src/providers/ToastProvider';
import { SidebarShowcaseView } from '../../src/features/showcase/SidebarShowcaseView';

describe('SidebarShowcaseView Feature Component', () => {
  function renderShowcase(
    overrides: Partial<React.ComponentProps<typeof SidebarShowcaseView>> = {}
  ) {
    const props = {
      currentVariant: 'stacked-vertical' as const,
      onVariantChange: vi.fn(),
      onAccentColorChange: vi.fn(),
      onOpenDrawer: vi.fn(),
      onToggleCollapse: vi.fn(),
      ...overrides,
    };

    const utils = render(
      <ToastProvider>
        <SidebarShowcaseView {...props} />
      </ToastProvider>
    );

    return { ...utils, props };
  }

  it('should render default stacked-vertical variant with live JSX snippet', () => {
    const { container } = renderShowcase();

    expect(container.querySelector('pre code')?.textContent).toContain(
      'variant="stacked-vertical"'
    );
  });

  it('should switch sidebar variant, dispatch custom event, and show toast notification', () => {
    const eventListener = vi.fn();
    window.addEventListener('uxu:sidebar-variant-change', eventListener);

    const { props } = renderShowcase();

    const dualTab = screen
      .getAllByRole('tab')
      .find((t) => /Çift|Dual/i.test(t.textContent ?? ''));

    expect(dualTab).toBeDefined();
    fireEvent.click(dualTab as HTMLElement);

    expect(props.onVariantChange).toHaveBeenCalledWith('dual-column');
    expect(eventListener).toHaveBeenCalled();
    expect(screen.getByText('Sol Menü Modu Güncellendi')).toBeDefined();

    window.removeEventListener('uxu:sidebar-variant-change', eventListener);
  });

  it('should render drawer and mini-rail snippets when initialized with those variants', () => {
    const { container, rerender } = renderShowcase({ currentVariant: 'drawer' });
    expect(container.querySelector('pre code')?.textContent).toContain('variant="drawer"');

    rerender(
      <ToastProvider>
        <SidebarShowcaseView currentVariant="mini-rail" />
      </ToastProvider>
    );
    expect(container.querySelector('pre code')?.textContent).toContain('variant="mini-rail"');
  });
});
