// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import React, { useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  Button,
  Input,
  CurrencyInput,
  Select,
  MultiSelectTagInput,
  Checkbox,
  type CurrencyCode,
} from '../../src/components/primitives';
import { ToastProvider, useToast } from '../../src/providers/ToastProvider';

const B2BInvoiceForm: React.FC<{ onSubmitPayload: (payload: any) => void }> = ({
  onSubmitPayload,
}) => {
  const { notify } = useToast();
  const [phone, setPhone] = useState('');
  const [taxId, setTaxId] = useState('');
  const [amount, setAmount] = useState(1000);
  const [currency, setCurrency] = useState<CurrencyCode>('TRY');
  const [region, setRegion] = useState('');
  const [tags, setTags] = useState<string[]>(['e-Fatura Mükellefi']);
  const [accepted, setAccepted] = useState(false);
  const [formError, setFormError] = useState<string | undefined>();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taxId || !region || !accepted) {
      setFormError('Zorunlu alanları doldurun');
      return;
    }
    setFormError(undefined);
    const payload = { phone, taxId, amount, currency, region, tags };
    onSubmitPayload(payload);
    notify({
      title: 'Fatura Oluşturuldu',
      description: `${amount} ${currency} tutarında kayıt işlendi.`,
      tone: 'success',
      durationMs: 0,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input
        label="Yetkili Telefon"
        mask="phone"
        value={phone}
        onChange={setPhone}
        placeholder="Telefon girin"
      />
      <Input
        label="Vergi Numarası"
        mask="tax-id"
        value={taxId}
        onChange={setTaxId}
        placeholder="VKN girin"
        errorText={formError}
      />
      <CurrencyInput
        label="Fatura Tutarı"
        value={amount}
        onChange={setAmount}
        currency={currency}
        onCurrencyChange={setCurrency}
        vatRate={20}
      />
      <Select
        label="Vergi Bölgesi"
        value={region}
        onChange={setRegion}
        placeholder="Bölge seçin"
        options={[
          { value: 'tr-ist', label: 'İstanbul' },
          { value: 'tr-ank', label: 'Ankara' },
        ]}
      />
      <MultiSelectTagInput tags={tags} onChange={setTags} />
      <Checkbox
        label="Fatura bilgilerini onaylıyorum"
        value={accepted}
        onChange={setAccepted}
      />
      <Button type="submit">Faturayı Kaydet</Button>
    </form>
  );
};

describe('Enterprise B2B Form Workflow Integration', () => {
  it('should block submission with validation error when required fields are missing, then submit valid masked payload and show toast', () => {
    const onSubmitPayload = vi.fn();

    render(
      <ToastProvider>
        <B2BInvoiceForm onSubmitPayload={onSubmitPayload} />
      </ToastProvider>
    );

    // 1. Attempt invalid submit
    fireEvent.click(screen.getByRole('button', { name: /Faturayı Kaydet/i }));
    expect(screen.getByText('Zorunlu alanları doldurun')).toBeDefined();
    expect(onSubmitPayload).not.toHaveBeenCalled();

    // 2. Fill masked phone & tax-id
    fireEvent.change(screen.getByPlaceholderText('Telefon girin'), {
      target: { value: '5559876543' },
    });
    fireEvent.change(screen.getByPlaceholderText('VKN girin'), {
      target: { value: '1234567890' },
    });

    // 3. Increment currency by +1B and switch to USD
    fireEvent.click(screen.getByRole('button', { name: '+1B' }));
    fireEvent.change(screen.getByRole('combobox', { name: /Para birimi seçin/i }), {
      target: { value: 'USD' },
    });

    // 4. Select tax region from searchable Select
    fireEvent.click(screen.getByText('Bölge seçin').closest('button') as HTMLButtonElement);
    fireEvent.click(screen.getByRole('option', { name: 'İstanbul' }));

    // 5. Add a tag via Enter
    const tagInput = screen.getByPlaceholderText('Yeni ekle...');
    fireEvent.change(tagInput, { target: { value: 'Acil' } });
    fireEvent.keyDown(tagInput, { key: 'Enter' });

    // 6. Accept terms checkbox
    fireEvent.click(screen.getByRole('checkbox'));

    // 7. Submit form
    fireEvent.click(screen.getByRole('button', { name: /Faturayı Kaydet/i }));

    expect(onSubmitPayload).toHaveBeenCalledWith({
      phone: '(555) 987 65 43',
      taxId: '123 456 7890',
      amount: 2000,
      currency: 'USD',
      region: 'tr-ist',
      tags: ['e-Fatura Mükellefi', 'Acil'],
    });

    // 8. Verify success toast rendered
    expect(screen.getByText('Fatura Oluşturuldu')).toBeDefined();
    expect(screen.getByText(/2000 USD tutarında kayıt işlendi/i)).toBeDefined();
  });
});
