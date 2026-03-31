import React, { useState, useEffect } from 'react';
import { attendanceApi, employeeApi } from '../../api/apiClient';
import { Table, Modal, ConfirmModal, PageHeader, Btn, FormField, Select, Alert, Badge, Input, Card } from '../../components';

const statusColor = { Present: 'green', Absent: 'red', Late: 'yellow' };

export default function AttendancePage() {
  const [emps, setEmps]           = useState([]);
  const [selEmp, setSelEmp]       = useState('');
  const [month, setMonth]         = useState(new Date().getMonth() + 1);
  const [year, setYear]           = useState(new Date().getFullYear());
  const [records, setRecords]     = useState([]);
  const [summary, setSummary]     = useState(null);
  const [loading, setLoading]     = useState(false);
  const [modal, setModal]         = useState(false);
  const [form, setForm]           = useState({ employeeId: '', date: '', status: 'Present' });
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState('');
  const [confirm, setConfirm]     = useState(null);

  useEffect(() => {
    employeeApi.getAll().then(r => setEmps(r.data)).catch(() => {});
  }, []);

  const load = async () => {
    if (!selEmp) return;
    setLoading(true);
    try {
      const [r, s] = await Promise.all([
        attendanceApi.getByEmployee(selEmp, { month, year }),
        attendanceApi.getSummary(selEmp, { month, year }),
      ]);
      setRecords(r.data); setSummary(s.data);
    } catch { setError('Failed to load attendance.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [selEmp, month, year]);

  const handleAdd = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      await attendanceApi.add({ ...form, employeeId: Number(form.employeeId) });
      setModal(false); load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save.');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await attendanceApi.delete(confirm); setConfirm(null); load(); }
    catch { alert('Delete failed.'); }
  };

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  const columns = [
    { key: 'date', label: 'Date', render: r => new Date(r.date).toLocaleDateString() },
    { key: 'status', label: 'Status', render: r => <Badge label={r.status} color={statusColor[r.status] || 'slate'} /> },
    { key: 'actions', label: '', render: r => (
      <Btn size="sm" variant="danger" onClick={() => setConfirm(r.id)}>Delete</Btn>
    )},
  ];

  return (
    <div>
      <PageHeader title="Attendance" sub="Record and view employee attendance"
        action={<Btn onClick={() => setModal(true)}>+ Add Record</Btn>} />

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <Select value={selEmp} onChange={e => setSelEmp(e.target.value)} className="w-52">
          <option value="">Select Employee</option>
          {emps.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
        </Select>
        <Select value={month} onChange={e => setMonth(Number(e.target.value))} className="w-28">
          {months.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
        </Select>
        <Select value={year} onChange={e => setYear(Number(e.target.value))} className="w-24">
          {[2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
        </Select>
      </div>

      {/* Summary cards */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          {[
            { label: 'Present', value: summary.present, color: 'text-emerald-600' },
            { label: 'Absent',  value: summary.absent,  color: 'text-red-500' },
            { label: 'Late',    value: summary.late,    color: 'text-amber-500' },
            { label: 'Total',   value: summary.totalRecorded, color: 'text-slate-800' },
          ].map(s => (
            <Card key={s.label} className="p-4 text-center">
              <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </Card>
          ))}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
        {!selEmp ? (
          <p className="text-center text-slate-400 py-8">Select an employee to view attendance.</p>
        ) : (
          <Table columns={columns} data={records} loading={loading} emptyMsg="No attendance records for this period." />
        )}
      </div>

      {/* Add Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Add Attendance Record">
        <form onSubmit={handleAdd} className="flex flex-col gap-4">
          {error && <Alert message={error} />}
          <FormField label="Employee">
            <Select value={form.employeeId} onChange={e => setForm(p => ({ ...p, employeeId: e.target.value }))} required>
              <option value="">Select employee</option>
              {emps.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
            </Select>
          </FormField>
          <FormField label="Date">
            <Input type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} required />
          </FormField>
          <FormField label="Status">
            <Select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Late">Late</option>
            </Select>
          </FormField>
          <div className="flex gap-3 justify-end">
            <Btn type="button" variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : 'Add Record'}</Btn>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!confirm} onClose={() => setConfirm(null)} onConfirm={handleDelete}
        message="Delete this attendance record?" />
    </div>
  );
}
