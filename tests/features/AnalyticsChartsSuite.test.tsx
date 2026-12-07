// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  AnalyticsChartsSuite,
  ANALYTICS_PERIOD_DATA,
  TRAFFIC_SOURCES,
  TOP_PERFORMING_PAGES,
  GEOGRAPHIC_DISTRIBUTION,
  DEVICE_ANALYTICS,
  type AnalyticsPeriod,
} from '../../src/features/showcase/AnalyticsChartsSuite';

describe('AnalyticsChartsSuite Feature Component', () => {
  it('should export complete analytics datasets for all 4 time periods', () => {
    const periods: AnalyticsPeriod[] = ['24h', '7d', '30d', '1y'];
    periods.forEach((p) => {
      const ds = ANALYTICS_PERIOD_DATA[p];
      expect(ds.labels.length).toBe(7);
      expect(ds.revenueK.length).toBe(7);
      expect(ds.visitorsK.length).toBe(7);
      expect(ds.totalRevenue).toBeTruthy();
    });

    expect(TRAFFIC_SOURCES.length).toBeGreaterThan(0);
    expect(TOP_PERFORMING_PAGES.length).toBeGreaterThan(0);
    expect(GEOGRAPHIC_DISTRIBUTION.length).toBeGreaterThan(0);
    expect(DEVICE_ANALYTICS.length).toBeGreaterThan(0);
  });

  it('should render SVG revenue chart and traffic sources in compact overview mode', () => {
    const { container } = render(
      <AnalyticsChartsSuite
        period="30d"
        onPeriodChange={vi.fn()}
        fullAnalyticsMode={false}
      />
    );

    expect(container.querySelector('svg')).not.toBeNull();
    expect(screen.getAllByText(/\$124,592\.00/).length).toBeGreaterThan(0);
  });

  it('should render full analytics dashboard with KPI cards, device stats, and top pages table', () => {
    const onPeriodChange = vi.fn();
    const { rerender } = render(
      <AnalyticsChartsSuite
        period="7d"
        onPeriodChange={onPeriodChange}
        fullAnalyticsMode={true}
      />
    );

    expect(screen.getAllByText(/\$42,890\.00/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/19,840/).length).toBeGreaterThan(0);

    // Rerender with 1y period
    rerender(
      <AnalyticsChartsSuite
        period="1y"
        onPeriodChange={onPeriodChange}
        fullAnalyticsMode={true}
      />
    );
    expect(screen.getAllByText(/\$1,284,900\.00/).length).toBeGreaterThan(0);
  });

  it('should allow switching chart display modes', () => {
    const { container } = render(
      <AnalyticsChartsSuite
        period="30d"
        onPeriodChange={vi.fn()}
        fullAnalyticsMode={true}
      />
    );

    const tabs = screen.getAllByRole('tab');
    expect(tabs.length).toBeGreaterThan(0);
    fireEvent.click(tabs[1]);
    expect(container.querySelector('svg')).not.toBeNull();
  });
});
