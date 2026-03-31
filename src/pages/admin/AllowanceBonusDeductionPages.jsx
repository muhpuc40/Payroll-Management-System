import React from 'react';
import ScopedCrudPage from './ScopedCrudPage';
import { allowanceApi, bonusApi, deductionApi } from '../../api/apiClient';

// ── Allowances ────────────────────────────────────────────────────────────────
export function AllowancesPage() {
  return (
    <ScopedCrudPage
      title="Allowances"
      apiModule={allowanceApi}
      extraFields={[
        { key: 'name',   label: 'Allowance Name', type: 'text',   placeholder: 'e.g. Housing Allowance' },
        { key: 'amount', label: 'Amount (৳)',      type: 'number', isFloat: true, placeholder: '1500.00' },
      ]}
      columns={[
        { key: 'name',   label: 'Name' },
        { key: 'amount', label: 'Amount', render: r => `৳${Number(r.amount).toLocaleString()}` },
      ]}
    />
  );
}

// ── Bonuses ───────────────────────────────────────────────────────────────────
export function BonusesPage() {
  return (
    <ScopedCrudPage
      title="Bonuses"
      apiModule={bonusApi}
      extraFields={[
        { key: 'name',  label: 'Bonus Name', type: 'text', placeholder: 'e.g. Performance Bonus' },
        { key: 'type',  label: 'Type',       options: [{ value: 'Fixed', label: 'Fixed Amount' }, { value: 'Percentage', label: 'Percentage (%)' }], default: 'Fixed' },
        { key: 'value', label: 'Value',      type: 'number', isFloat: true, placeholder: 'e.g. 500 or 15' },
      ]}
      columns={[
        { key: 'name',  label: 'Name' },
        { key: 'type',  label: 'Type' },
        { key: 'value', label: 'Value', render: r => r.type === 'Percentage' ? `${r.value}%` : `৳${Number(r.value).toLocaleString()}` },
      ]}
    />
  );
}

// ── Deductions ────────────────────────────────────────────────────────────────
export function DeductionsPage() {
  return (
    <ScopedCrudPage
      title="Deductions"
      apiModule={deductionApi}
      extraFields={[
        { key: 'name',   label: 'Deduction Name', type: 'text',   placeholder: 'e.g. Income Tax' },
        { key: 'amount', label: 'Amount (৳)',      type: 'number', isFloat: true, placeholder: '500.00' },
      ]}
      columns={[
        { key: 'name',   label: 'Name' },
        { key: 'amount', label: 'Amount', render: r => `৳${Number(r.amount).toLocaleString()}` },
      ]}
    />
  );
}
