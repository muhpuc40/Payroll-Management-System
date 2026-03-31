import React, { useState, useEffect } from 'react';
import { payslipApi } from '../../api/apiClient';
import { StatCard, Card, Spinner, Alert, Select, Btn } from '../../components';

export default function AdminDashboard() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchSummary = async () => {
    setLoading(true); setError('');
    try {
      const res = await payslipApi.getSummary({ month, year });
      setSummary(res.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load summary.');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchSummary(); }, [month, year]);

  const fmt = (n) => n != null ? `৳${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—';
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-sm text-slate-500">Payroll summary overview</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="w-28">
            {months.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
          </Select>
          <Select value={year} onChange={(e) => setYear(Number(e.target.value))} className="w-24">
            {[2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
          </Select>
        </div>
      </div>

      {error && <Alert type="error" message={error} />}

      {loading ? <Spinner /> : summary && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard label="Employees" value={summary.employeeCount ?? 0} icon="👥" color="indigo" />
            <StatCard label="Total Base Salary" value={fmt(summary.totalBaseSalary)} icon="💼" color="blue" />
            <StatCard label="Total Allowances" value={fmt(summary.totalAllowances)} icon="💰" color="green" />
            <StatCard label="Total Bonuses" value={fmt(summary.totalBonuses)} icon="🎁" color="amber" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <StatCard label="Total Deductions" value={fmt(summary.totalDeductions)} icon="➖" color="red" />
            <StatCard label="Attendance Penalty" value={fmt(summary.totalAttendancePenalty)} icon="⚠️" color="amber" />
            <StatCard label="Net Payable" value={fmt(summary.totalNetPayable)} icon="✅" color="green" sub="Final payout" />
          </div>

          {/* Breakdown card */}
          <Card className="p-6">
            <h2 className="text-base font-bold text-slate-700 mb-4">
              Payroll Breakdown — {months[month-1]} {year}
            </h2>
            <div className="space-y-3">
              {[
                { label: 'Base Salary',         value: summary.totalBaseSalary,         sign: '' },
                { label: 'Allowances',           value: summary.totalAllowances,          sign: '+' },
                { label: 'Bonuses',              value: summary.totalBonuses,             sign: '+' },
                { label: 'Deductions',           value: summary.totalDeductions,          sign: '-' },
                { label: 'Attendance Penalties', value: summary.totalAttendancePenalty,   sign: '-' },
              ].map((row) => (
                <div key={row.label} className="flex justify-between items-center py-2 border-b border-slate-50">
                  <span className="text-sm text-slate-600">{row.label}</span>
                  <span className={`text-sm font-semibold ${row.sign === '+' ? 'text-emerald-600' : row.sign === '-' ? 'text-red-500' : 'text-slate-800'}`}>
                    {row.sign}{fmt(row.value)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between items-center pt-2">
                <span className="text-base font-bold text-slate-800">Net Payable</span>
                <span className="text-base font-bold text-indigo-600">{fmt(summary.totalNetPayable)}</span>
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
