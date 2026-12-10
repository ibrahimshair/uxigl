// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  Button,
  Input,
  Checkbox,
  Switch,
  Alert,
  Progress,
  Slider,
  Tooltip,
  Chip,
} from '../../src/components/primitives';
import {
  Modal,
  Drawer,
  Tabs,
  Accordion,
  SegmentedControl,
} from '../../src/components/composites';

describe('WAI-ARIA Accessibility & Keyboard Compliance Suite', () => {
  it('should expose proper ARIA states on Button (aria-busy, aria-pressed, aria-expanded)', () => {
    render(
      <div>
        <Button loading loadingText="Kaydediliyor">Kaydet</Button>
        <Button toggleable defaultPressed={true}>Sabitle</Button>
        <Button collapsible defaultExpanded={true}>Detaylar</Button>
      </div>
    );

    const buttons = screen.getAllByRole('button');
    expect(buttons[0].getAttribute('aria-busy')).toBe('true');
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true');
    expect(buttons[2].getAttribute('aria-expanded')).toBe('true');
  });

  it('should associate Input label with control and set aria-invalid on error', () => {
    render(
      <Input
        id="email-field"
        label="E-Posta Adresi"
        value="bad-email"
        onChange={vi.fn()}
        errorText="Geçerli bir e-posta girin"
      />
    );

    const input = screen.getByLabelText(/E-Posta Adresi/i);
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('should enforce role="checkbox" (including mixed) and role="switch" semantics', () => {
    render(
      <div>
        <Checkbox value={false} indeterminate onChange={vi.fn()} label="Tümünü Seç" />
        <Switch value={true} onChange={vi.fn()} label="Bildirimler" />
      </div>
    );

    const checkbox = screen.getByRole('checkbox');
    expect(checkbox.getAttribute('aria-checked')).toBe('mixed');

    const toggle = screen.getByRole('switch');
    expect(toggle.getAttribute('aria-checked')).toBe('true');
  });

  it('should enforce role="alert", role="progressbar", role="slider", and role="tooltip"', () => {
    render(
      <div>
        <Alert title="Uyarı" tone="warning" />
        <Progress value={42} max={100} />
        <Slider value={60} min={0} max={100} onChange={vi.fn()} label="Parlaklık" />
        <Tooltip content="Yardım Metni">
          <button type="button">İpucu</button>
        </Tooltip>
      </div>
    );

    expect(screen.getByRole('alert')).toBeDefined();
    const bar = screen.getByRole('progressbar');
    expect(bar.getAttribute('aria-valuenow')).toBe('42');
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('100');

    const slider = screen.getByRole('slider') as HTMLInputElement;
    expect(slider.value).toBe('60');

    // Focus triggers accessible tooltip
    fireEvent.focus(screen.getByRole('button', { name: 'İpucu' }).parentElement as HTMLElement);
    expect(screen.getByRole('tooltip').textContent).toContain('Yardım Metni');
  });

  it('should enforce role="dialog" and aria-modal="true" on Modal and Drawer', () => {
    const { rerender } = render(
      <Modal open={true} onClose={vi.fn()} title="Onay Penceresi">
        <p>Emin misiniz?</p>
      </Modal>
    );

    const modalDialog = screen.getByRole('dialog');
    expect(modalDialog.getAttribute('aria-modal')).toBe('true');

    rerender(
      <Drawer open={true} onClose={vi.fn()} title="Yan Panel">
        <p>Panel İçeriği</p>
      </Drawer>
    );

    const drawerDialog = screen.getByRole('dialog');
    expect(drawerDialog.getAttribute('aria-modal')).toBe('true');
  });

  it('should enforce tablist/tab semantics and keyboard activation on Chip, Tabs, Accordion, and SegmentedControl', () => {
    const onChipClick = vi.fn();
    render(
      <div>
        <Chip onClick={onChipClick}>Filtre Etiketi</Chip>
        <Tabs
          items={[
            { id: 't1', label: 'Sekme 1' },
            { id: 't2', label: 'Sekme 2' },
          ]}
          activeId="t1"
          onChange={vi.fn()}
        />
        <SegmentedControl
          value="a"
          onChange={vi.fn()}
          options={[
            { value: 'a', label: 'Seçenek A' },
            { value: 'b', label: 'Seçenek B' },
          ]}
        />
        <Accordion
          items={[{ id: 'a1', title: 'Soru 1', content: 'Cevap 1' }]}
        />
      </div>
    );

    const chip = screen.getByRole('button', { name: /Filtre Etiketi/i });
    fireEvent.keyDown(chip, { key: 'Enter' });
    expect(onChipClick).toHaveBeenCalledTimes(1);

    expect(screen.getAllByRole('tablist').length).toBe(2);
    expect(screen.getByRole('tab', { name: 'Sekme 1' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tab', { name: 'Seçenek A' }).getAttribute('aria-selected')).toBe('true');
  });
});
