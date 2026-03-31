import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { payslipApi } from '../../api/apiClient';
import { Card, Badge, Spinner, Alert, Select, Btn } from '../../components';

const statusColor = { Draft: 'slate', Approved: 'blue', Paid: 'green' };
const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const monthsFull = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function MyPayslipsPage() {
  const navigate = useNavigate();
  const [payslips, setPayslips] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [year, setYear]         = useState(new Date().getFullYear());

  useEffect(() => {
    const load = async () => {
      setLoading(true); setError('');
      try {
        // Employee role: GET /api/Payslip returns own payslips
        const res = await payslipApi.getAll({ year });
        setPayslips(res.data);
      } catch {
        setError('Failed to load payslips.');
      } finally { setLoading(false); }
    };
    load();
  }, [year]);

  const fmt = (n) => `৳${Number(n ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Payslips</h1>
          <p className="text-sm text-slate-500">Your salary history</p>
        </div>
        <Select value={year} onChange={e => setYear(Number(e.target.value))} className="w-28">
          {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
        </Select>
      </div>

      {error && <Alert type="error" message={error} />}
      {loading ? <Spinner /> : (
        payslips.length === 0 ? (
          <Card className="p-10 text-center text-slate-400">No payslips found for {year}.</Card>
        ) : (
          <div className="space-y-3">
            {payslips.map(p => (
              <Card key={p.id} className="p-5 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => navigate(`/employee/payslips/${p.id}`)}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-800">{monthsFull[(p.month ?? 1) - 1]} {p.year}</p>
                    <div className="flex gap-4 mt-2 text-sm text-slate-500">
                      <span>Base: <span className="text-slate-700 font-medium">{fmt(p.basicSalary)}</span></span>
                      <span>Allowances: <span className="text-emerald-600 font-medium">+{fmt(p.totalAllowances)}</span></span>
                      <span>Deductions: <span className="text-red-500 font-medium">-{fmt((p.totalDeductions ?? 0) + (p.attendancePenalty ?? 0))}</span></span>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-2">
                    <Badge label={p.status} color={statusColor[p.status]} />
                    <p className="text-xl font-bold text-indigo-700">{fmt(p.netPayable)}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )
      )}
    </div>
  );
}
