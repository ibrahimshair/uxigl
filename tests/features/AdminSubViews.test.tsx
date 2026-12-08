// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '../../src/providers/ThemeProvider';
import { ToastProvider } from '../../src/providers/ToastProvider';

vi.mock('sheetgl', () => ({
  SheetGL: () => <div data-testid="mock-sheetgl" />,
}));

import {
  AdminSubViews,
  type ExtendedAdminViewId,
} from '../../src/features/showcase/AdminSubViews';

describe('AdminSubViews Feature Component', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  function renderAdminView(
    viewId: ExtendedAdminViewId,
    onSelectElementComponent = vi.fn()
  ) {
    return render(
      <ThemeProvider initialPreferences={{ mode: 'dark' }}>
        <ToastProvider>
          <AdminSubViews
            viewId={viewId}
            onSelectElementComponent={onSelectElementComponent}
          />
        </ToastProvider>
      </ThemeProvider>
    );
  }

  it('should render user directory rows in users view', () => {
    renderAdminView('users');

    expect(screen.getByText('Deniz Kaya')).toBeDefined();
    expect(screen.getByText('Selin Yılmaz')).toBeDefined();
    expect(screen.getByText('Mert Can')).toBeDefined();
  });

  it('should render all 9 extended enterprise admin sub-views without runtime errors', () => {
    const allViews: ExtendedAdminViewId[] = [
      'users',
      'products',
      'forms',
      'elements-overview',
      'reports',
      'messages',
      'calendar',
      'settings',
      'security',
    ];

    allViews.forEach((vid) => {
      const { container, unmount } = renderAdminView(vid);
      expect(container.firstChild).not.toBeNull();
      unmount();
    });
  });
});
