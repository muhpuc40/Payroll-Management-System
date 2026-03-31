import React, { useState, useEffect } from 'react';
import { payslipApi, attendanceApi } from '../../api/apiClient';
import { useAuth } from '../../context/AuthContext';
import { StatCard, Card, Spinner, Alert, Badge } from '../../components';

const statusColor = { Draft: 'slate', Approved: 'blue', Paid: 'green' };
const attendanceColor = { Present: 'green', Absent: 'red', Late: 'yellow' };

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const now = new Date();
  const month = now.getMonth() + 1;
  const year  = now.getFullYear();
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  const [payslips, setPayslips]   = useState([]);
  const [summary, setSummary]     = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');

  // employee's numeric id is stored as userId in the JWT (NameIdentifier claim)
  // but we need employeeId — fetch from payslips or attendance
  const [empId, setEmpId]         = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        // Get payslips — the API returns employee's own when role=Employee
        const res = await payslipApi.getAll({ month, year });
        const list = Array.isArray(res.data) ? res.data : [];
        setPayslips(list);

        if (list.length > 0) {
          const id = list[0].employee?.id ?? list[0].employeeId;
          if (id) {
            setEmpId(id);
            const [att] = await Promise.all([
              attendanceApi.getSummary(id, { month, year }),
            ]);
            setSummary(att.data);
          }
        }
      } catch (e) {
        setError('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const fmt = (n) => `৳${Number(n ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  const latestPayslip = payslips[0];

  if (loading) return <Spinner size="lg" />;

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white">
        <p className="text-indigo-200 text-sm font-medium">Welcome back,</p>
        <h1 className="text-2xl font-bold mt-0.5">{user?.username} 👋</h1>
        <p className="text-indigo-300 text-sm mt-1">{months[month - 1]} {year}</p>
        {user?.mustChangePassword && (
          <div className="mt-3 bg-amber-400/20 border border-amber-300/30 rounded-lg px-3 py-2 text-amber-200 text-sm">
            ⚠️ Please <a href="/employee/change-password" className="underline font-semibold">change your password</a> — you're using a temporary password.
          </div>
        )}
      </div>

      {error && <Alert type="error" message={error} />}

      {/* Attendance summary */}
      {summary && (
        <div>
          <h2 className="text-base font-bold text-slate-700 mb-3">This Month's Attendance</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard label="Present" value={summary.present}       icon="✅" color="green" />
            <StatCard label="Absent"  value={summary.absent}        icon="❌" color="red" />
            <StatCard label="Late"    value={summary.late}          icon="⏰" color="amber" />
            <StatCard label="Recorded" value={summary.totalRecorded} icon="📅" color="indigo" />
          </div>
        </div>
      )}

      {/* Latest payslip */}
      {latestPayslip && (
        <div>
          <h2 className="text-base font-bold text-slate-700 mb-3">Latest Payslip</h2>
          <Card className="p-5">
            <div className="flex justify-between items-center mb-4">
              <div>
                <p className="text-sm text-slate-500">{months[(latestPayslip.month ?? 1) - 1]} {latestPayslip.year}</p>
                <p className="text-2xl font-bold text-indigo-700 mt-0.5">{fmt(latestPayslip.netPayable)}</p>
              </div>
              <Badge label={latestPayslip.status} color={statusColor[latestPayslip.status]} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm border-t border-slate-50 pt-4">
              {[
                { label: 'Base Salary',  val: fmt(latestPayslip.basicSalary) },
                { label: 'Allowances',   val: fmt(latestPayslip.totalAllowances) },
                { label: 'Bonuses',      val: fmt(latestPayslip.totalBonuses) },
                { label: 'Deductions',   val: fmt((latestPayslip.totalDeductions ?? 0) + (latestPayslip.attendancePenalty ?? 0)) },
              ].map(r => (
                <div key={r.label}>
                  <p className="text-xs text-slate-400">{r.label}</p>
                  <p className="font-semibold text-slate-700">{r.val}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {!latestPayslip && !loading && (
        <Card className="p-8 text-center text-slate-400">
          No payslip generated yet for {months[month - 1]} {year}.
        </Card>
      )}
    </div>
  );
}
