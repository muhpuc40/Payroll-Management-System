import React, { useState, useEffect } from 'react';
import { payslipApi, employeeApi } from '../../api/apiClient';
import { Table, Modal, PageHeader, Btn, FormField, Select, Alert, Badge, Card, Spinner, Input } from '../../components';

const statusColor = { Draft: 'slate', Approved: 'blue', Paid: 'green' };

export default function PayslipsPage() {
  const now = new Date();
  const [month, setMonth]       = useState(now.getMonth() + 1);
  const [year, setYear]         = useState(now.getFullYear());
  const [data, setData]         = useState([]);
  const [emps, setEmps]         = useState([]);
  const [loading, setLoading]   = useState(false);
  const [genModal, setGenModal] = useState(false);
  const [genForm, setGenForm]   = useState({ employeeId: '', month: now.getMonth() + 1, year: now.getFullYear() });
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError]     = useState('');
  const [detail, setDetail]     = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError]       = useState('');

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const fmt = (n) => `৳${Number(n ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

  const load = async () => {
    setLoading(true); setError('');
    try {
      const [p, e] = await Promise.all([
        payslipApi.getAll({ month, year }),
        employeeApi.getAll(),
      ]);
      setData(p.data); setEmps(e.data);
    } catch { setError('Failed to load payslips.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [month, year]);

  // ── Generate single ───────────────────────────────────────────────────────
  const handleGenerate = async (e) => {
    e.preventDefault(); setGenLoading(true); setGenError('');
    try {
      await payslipApi.generate({
        employeeId: Number(genForm.employeeId),
        month: Number(genForm.month),
        year: Number(genForm.year),
      });
      setGenModal(false); load();
    } catch (err) {
      setGenError(err.response?.data?.message || 'Generation failed.');
    } finally { setGenLoading(false); }
  };

  // ── Generate all ──────────────────────────────────────────────────────────
  const handleGenerateAll = async () => {
    if (!window.confirm(`Generate payslips for ALL active employees for ${months[month-1]} ${year}?`)) return;
    setLoading(true);
    try {
      await payslipApi.generateAll({ month, year });
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Generation failed.');
      setLoading(false);
    }
  };

  // ── View detail ───────────────────────────────────────────────────────────
  const openDetail = async (id) => {
    setDetailLoading(true); setDetail(null);
    try {
      const res = await payslipApi.getById(id);
      setDetail(res.data);
    } catch { alert('Failed to load payslip detail.'); }
    finally { setDetailLoading(false); }
  };

  // ── Approve / Pay ─────────────────────────────────────────────────────────
  const handleApprove = async (id) => {
    setActionLoading(id);
    try { await payslipApi.approve(id); load(); }
    catch (err) { alert(err.response?.data?.message || 'Failed.'); }
    finally { setActionLoading(null); }
  };

  const handlePay = async (id) => {
    setActionLoading(id);
    try { await payslipApi.pay(id); load(); }
    catch (err) { alert(err.response?.data?.message || 'Failed.'); }
    finally { setActionLoading(null); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this Draft payslip?')) return;
    try { await payslipApi.delete(id); load(); }
    catch (err) { alert(err.response?.data?.message || 'Failed.'); }
  };

  const columns = [
    { key: 'employee', label: 'Employee',   render: r => r.employee?.firstName + ' ' + r.employee?.lastName },
    { key: 'dept',     label: 'Department', render: r => r.employee?.department ?? '—' },
    { key: 'base',     label: 'Base',       render: r => fmt(r.basicSalary) },
    { key: 'gross',    label: 'Gross',      render: r => fmt((r.basicSalary ?? 0) + (r.totalAllowances ?? 0) + (r.totalBonuses ?? 0)) },
    { key: 'deduct',   label: 'Deductions', render: r => fmt((r.totalDeductions ?? 0) + (r.attendancePenalty ?? 0)) },
    { key: 'net',      label: 'Net Payable',render: r => <span className="font-bold text-indigo-700">{fmt(r.netPayable)}</span> },
    { key: 'status',   label: 'Status',     render: r => <Badge label={r.status} color={statusColor[r.status]} /> },
    { key: 'actions',  label: 'Actions',    render: r => (
      <div className="flex gap-1 flex-wrap">
        <Btn size="sm" variant="ghost" onClick={() => openDetail(r.id)}>View</Btn>
        {r.status === 'Draft'    && <Btn size="sm" variant="primary"  disabled={actionLoading === r.id} onClick={() => handleApprove(r.id)}>Approve</Btn>}
        {r.status === 'Approved' && <Btn size="sm" variant="success"  disabled={actionLoading === r.id} onClick={() => handlePay(r.id)}>Mark Paid</Btn>}
        {r.status === 'Draft'    && <Btn size="sm" variant="danger"   onClick={() => handleDelete(r.id)}>Delete</Btn>}
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader
        title="Payslips"
        sub="Generate, approve, and pay employee payslips"
        action={
          <div className="flex gap-2">
            <Btn variant="secondary" onClick={handleGenerateAll}>⚡ Generate All</Btn>
            <Btn onClick={() => { setGenForm({ employeeId: '', month, year }); setGenError(''); setGenModal(true); }}>
              + Generate
            </Btn>
          </div>
        }
      />

      {/* Filters */}
      <div className="flex gap-3 mb-4 flex-wrap">
        <Select value={month} onChange={e => setMonth(Number(e.target.value))} className="w-28">
          {months.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
        </Select>
        <Select value={year} onChange={e => setYear(Number(e.target.value))} className="w-24">
          {[2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
        </Select>
      </div>

      {error && <Alert type="error" message={error} />}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
        <Table columns={columns} data={data} loading={loading} emptyMsg="No payslips for this period. Click Generate to create." />
      </div>

      {/* Generate Modal */}
      <Modal open={genModal} onClose={() => setGenModal(false)} title="Generate Payslip">
        <form onSubmit={handleGenerate} className="flex flex-col gap-4">
          {genError && <Alert message={genError} />}
          <FormField label="Employee">
            <Select value={genForm.employeeId} onChange={e => setGenForm(p => ({ ...p, employeeId: e.target.value }))} required>
              <option value="">Select employee</option>
              {emps.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
            </Select>
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Month">
              <Select value={genForm.month} onChange={e => setGenForm(p => ({ ...p, month: e.target.value }))}>
                {months.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
              </Select>
            </FormField>
            <FormField label="Year">
              <Select value={genForm.year} onChange={e => setGenForm(p => ({ ...p, year: e.target.value }))}>
                {[2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
              </Select>
            </FormField>
          </div>
          <div className="flex gap-3 justify-end">
            <Btn type="button" variant="secondary" onClick={() => setGenModal(false)}>Cancel</Btn>
            <Btn type="submit" disabled={genLoading}>{genLoading ? 'Generating…' : 'Generate'}</Btn>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal open={!!detail || detailLoading} onClose={() => setDetail(null)} title="Payslip Detail" size="lg">
        {detailLoading ? <Spinner /> : detail && <PayslipDetailView data={detail} fmt={fmt} />}
      </Modal>
    </div>
  );
}

// ── Payslip Detail View (shared) ──────────────────────────────────────────────
export function PayslipDetailView({ data, fmt }) {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const statusColor = { Draft: 'slate', Approved: 'blue', Paid: 'green' };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-start pb-4 border-b border-slate-100">
        <div>
          <p className="text-lg font-bold text-slate-800">{data.employee?.fullName}</p>
          <p className="text-sm text-slate-500">{data.employee?.position} · {data.employee?.department}</p>
        </div>
        <div className="text-right">
          <Badge label={data.status} color={statusColor[data.status]} />
          <p className="text-xs text-slate-400 mt-1">{months[(data.month ?? 1) - 1]} {data.year}</p>
        </div>
      </div>

      {/* Line items */}
      <div className="space-y-1">
        <LineRow label="Base Salary" amount={data.baseSalary} fmt={fmt} bold />

        {data.allowances?.length > 0 && (
          <div className="pt-2">
            <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Allowances</p>
            {data.allowances.map((a, i) => <LineRow key={i} label={a.label} amount={a.amount} fmt={fmt} positive />)}
          </div>
        )}

        {data.bonuses?.length > 0 && (
          <div className="pt-2">
            <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Bonuses</p>
            {data.bonuses.map((b, i) => <LineRow key={i} label={b.label} amount={b.amount} fmt={fmt} positive />)}
          </div>
        )}

        {data.deductions?.length > 0 && (
          <div className="pt-2">
            <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Deductions</p>
            {data.deductions.map((d, i) => <LineRow key={i} label={d.label} amount={d.amount} fmt={fmt} negative />)}
          </div>
        )}

        {data.attendancePenalties?.length > 0 && (
          <div className="pt-2">
            <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Attendance Penalties</p>
            {data.attendancePenalties.map((p, i) => <LineRow key={i} label={p.label} amount={p.amount} fmt={fmt} negative />)}
          </div>
        )}
      </div>

      {/* Totals */}
      <div className="border-t border-slate-200 pt-3 space-y-1">
        <LineRow label="Gross Earnings"   amount={data.grossEarnings}   fmt={fmt} />
        <LineRow label="Total Reductions" amount={data.totalReductions} fmt={fmt} negative />
        <div className="flex justify-between items-center pt-2 border-t border-slate-200 mt-2">
          <span className="text-base font-bold text-slate-800">Net Payable</span>
          <span className="text-lg font-bold text-indigo-700">{fmt(data.netPayable)}</span>
        </div>
      </div>
    </div>
  );
}

function LineRow({ label, amount, fmt, bold, positive, negative }) {
  const color = positive ? 'text-emerald-600' : negative ? 'text-red-500' : 'text-slate-700';
  const sign  = positive ? '+' : negative ? '-' : '';
  return (
    <div className="flex justify-between items-center py-1">
      <span className={`text-sm ${bold ? 'font-semibold text-slate-800' : 'text-slate-600'}`}>{label}</span>
      <span className={`text-sm font-medium ${bold ? 'text-slate-800' : color}`}>
        {sign}{fmt(Math.abs(amount ?? 0))}
      </span>
    </div>
  );
}
