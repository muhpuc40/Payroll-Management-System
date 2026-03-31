import React, { useState, useEffect } from 'react';
import { attendanceApi, payslipApi } from '../../api/apiClient';
import { Card, Badge, Spinner, Alert, Select, StatCard } from '../../components';

const statusColor   = { Present: 'green', Absent: 'red', Late: 'yellow' };
const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const monthsFull = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function MyAttendancePage() {
  const now = new Date();
  const [month, setMonth]       = useState(now.getMonth() + 1);
  const [year, setYear]         = useState(now.getFullYear());
  const [records, setRecords]   = useState([]);
  const [summary, setSummary]   = useState(null);
  const [empId, setEmpId]       = useState(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');

  // Resolve own employee ID from payslip list (employee can't call /api/Employee/{id} directly without knowing their id)
  useEffect(() => {
    payslipApi.getAll({}).then(r => {
      const list = Array.isArray(r.data) ? r.data : [];
      if (list.length > 0) {
        setEmpId(list[0].employee?.id ?? list[0].employeeId ?? null);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!empId) { setLoading(false); return; }
    const load = async () => {
      setLoading(true); setError('');
      try {
        const [rec, sum] = await Promise.all([
          attendanceApi.getByEmployee(empId, { month, year }),
          attendanceApi.getSummary(empId, { month, year }),
        ]);
        setRecords(rec.data); setSummary(sum.data);
      } catch { setError('Failed to load attendance.'); }
      finally { setLoading(false); }
    };
    load();
  }, [empId, month, year]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Attendance</h1>
          <p className="text-sm text-slate-500">{monthsFull[month - 1]} {year}</p>
        </div>
        <div className="flex gap-2">
          <Select value={month} onChange={e => setMonth(Number(e.target.value))} className="w-28">
            {months.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
          </Select>
          <Select value={year} onChange={e => setYear(Number(e.target.value))} className="w-24">
            {[2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
          </Select>
        </div>
      </div>

      {error && <Alert type="error" message={error} />}

      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <StatCard label="Present"  value={summary.present}        icon="✅" color="green" />
          <StatCard label="Absent"   value={summary.absent}         icon="❌" color="red" />
          <StatCard label="Late"     value={summary.late}           icon="⏰" color="amber" />
          <StatCard label="Recorded" value={summary.totalRecorded}  icon="📅" color="indigo" />
        </div>
      )}

      {loading ? <Spinner /> : (
        records.length === 0 ? (
          <Card className="p-10 text-center text-slate-400">No attendance records for this period.</Card>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wide">
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Day</th>
                  <th className="px-4 py-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r, i) => {
                  const d = new Date(r.date);
                  return (
                    <tr key={r.id ?? i} className="border-t border-slate-50 hover:bg-slate-50">
                      <td className="px-4 py-3 text-slate-700">{d.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                      <td className="px-4 py-3 text-slate-500">{d.toLocaleDateString('en-US', { weekday: 'long' })}</td>
                      <td className="px-4 py-3"><Badge label={r.status} color={statusColor[r.status] || 'slate'} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  );
}
