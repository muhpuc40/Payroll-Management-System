import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { payslipApi } from '../../api/apiClient';
import { Spinner, Alert, Btn, Badge } from '../../components';

const statusColor = { Draft: 'slate', Approved: 'blue', Paid: 'green' };
const monthsFull = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function PayslipDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  useEffect(() => {
    payslipApi.getById(id)
      .then(r => setData(r.data))
      .catch(() => setError('Failed to load payslip.'))
      .finally(() => setLoading(false));
  }, [id]);

  const fmt = (n) => `৳${Number(n ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

  if (loading) return <Spinner size="lg" />;
  if (error)   return <Alert type="error" message={error} />;
  if (!data)   return null;

  return (
    <div className="max-w-xl mx-auto">
      <Btn variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-4">← Back</Btn>

      {/* Payslip card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Header band */}
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 px-6 py-5 text-white">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-indigo-200 text-xs uppercase tracking-widest mb-1">Payslip</p>
              <p className="text-xl font-bold">{data.employee?.fullName}</p>
              <p className="text-indigo-300 text-sm">{data.employee?.position} · {data.employee?.department}</p>
            </div>
            <div className="text-right">
              <Badge label={data.status} color={statusColor[data.status]} />
              <p className="text-indigo-200 text-sm mt-1">
                {monthsFull[(data.month ?? 1) - 1]} {data.year}
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-5 space-y-4">
          {/* Base */}
          <LineRow label="Base Salary" amount={data.baseSalary} fmt={fmt} bold />

          {/* Allowances */}
          {data.allowances?.length > 0 && (
            <Section title="Allowances">
              {data.allowances.map((a, i) => <LineRow key={i} label={a.label} amount={a.amount} fmt={fmt} positive />)}
              <SubTotal label="Total Allowances" value={fmt(data.totalAllowances)} color="text-emerald-600" />
            </Section>
          )}

          {/* Bonuses */}
          {data.bonuses?.length > 0 && (
            <Section title="Bonuses">
              {data.bonuses.map((b, i) => <LineRow key={i} label={b.label} amount={b.amount} fmt={fmt} positive />)}
              <SubTotal label="Total Bonuses" value={fmt(data.totalBonuses)} color="text-emerald-600" />
            </Section>
          )}

          {/* Deductions */}
          {data.deductions?.length > 0 && (
            <Section title="Deductions">
              {data.deductions.map((d, i) => <LineRow key={i} label={d.label} amount={d.amount} fmt={fmt} negative />)}
            </Section>
          )}

          {/* Attendance penalties */}
          {data.attendancePenalties?.length > 0 && (
            <Section title="Attendance Penalties">
              {data.attendancePenalties.map((p, i) => <LineRow key={i} label={p.label} amount={p.amount} fmt={fmt} negative />)}
            </Section>
          )}

          {/* Totals */}
          <div className="border-t-2 border-slate-200 pt-4 space-y-2">
            <div className="flex justify-between text-sm text-slate-600">
              <span>Gross Earnings</span>
              <span className="font-medium">{fmt(data.grossEarnings)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-600">
              <span>Total Reductions</span>
              <span className="font-medium text-red-500">-{fmt(data.totalReductions)}</span>
            </div>
            <div className="flex justify-between items-center border-t border-slate-200 pt-3 mt-1">
              <span className="text-lg font-bold text-slate-800">Net Payable</span>
              <span className="text-2xl font-bold text-indigo-700">{fmt(data.netPayable)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{title}</p>
      <div className="space-y-1 pl-1">{children}</div>
    </div>
  );
}

function SubTotal({ label, value, color }) {
  return (
    <div className={`flex justify-between text-xs font-semibold mt-1 ${color}`}>
      <span>{label}</span><span>{value}</span>
    </div>
  );
}

function LineRow({ label, amount, fmt, bold, positive, negative }) {
  const color = positive ? 'text-emerald-600' : negative ? 'text-red-500' : 'text-slate-700';
  const sign  = positive ? '+' : negative ? '-' : '';
  return (
    <div className="flex justify-between items-center py-1">
      <span className={`text-sm ${bold ? 'font-bold text-slate-800' : 'text-slate-600'}`}>{label}</span>
      <span className={`text-sm font-semibold ${bold ? 'text-slate-800' : color}`}>
        {sign}{fmt(Math.abs(amount ?? 0))}
      </span>
    </div>
  );
}
