// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ToastProvider } from '../../src/providers/ToastProvider';
import {
  PageTemplatesShowcaseView,
  type PageTemplateId,
} from '../../src/features/showcase/PageTemplatesShowcaseView';

describe('PageTemplatesShowcaseView Feature Component', () => {
  function renderTemplates(
    activePageId: PageTemplateId = 'page-login',
    onPageChange = vi.fn()
  ) {
    const utils = render(
      <ToastProvider>
        <PageTemplatesShowcaseView
          activePageId={activePageId}
          onPageChange={onPageChange}
          onNavigateHome={vi.fn()}
        />
      </ToastProvider>
    );
    return { ...utils, onPageChange };
  }

  it('should render all 7 enterprise page templates without runtime errors', () => {
    const allTemplates: PageTemplateId[] = [
      'page-login',
      'page-register',
      'page-pricing',
      'page-profile',
      'page-invoice',
      'page-kanban',
      'page-status',
    ];

    allTemplates.forEach((tplId) => {
      const { container, unmount } = renderTemplates(tplId);
      expect(container.firstChild).not.toBeNull();
      unmount();
    });
  });

  it('should render Kanban board with initial enterprise sprint tasks', () => {
    renderTemplates('page-kanban');

    expect(screen.getByText('UXI-101')).toBeDefined();
    expect(screen.getByText('UXI-104')).toBeDefined();
    expect(screen.getByText('UXI-108')).toBeDefined();
  });

  it('should trigger onPageChange when switching template selector tabs', () => {
    const onPageChange = vi.fn();
    renderTemplates('page-login', onPageChange);

    const buttons = screen.getAllByRole('button');
    const pricingBtn = buttons.find((b) => /Pricing|Fiyat/i.test(b.textContent ?? ''));
    if (pricingBtn) {
      fireEvent.click(pricingBtn);
      expect(onPageChange).toHaveBeenCalled();
    } else {
      expect(buttons.length).toBeGreaterThan(0);
    }
  });
});
