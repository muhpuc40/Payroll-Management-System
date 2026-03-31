import React, { useState, useEffect } from 'react';
import { departmentApi } from '../../api/apiClient';
import { Table, Modal, ConfirmModal, PageHeader, Btn, FormField, Input, Alert, Badge } from '../../components';

const empty = { name: '', baseSalary: '' };

export default function DepartmentsPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(null);

  const load = async () => {
    setLoading(true);
    try { const res = await departmentApi.getAll(); setData(res.data); }
    catch { setError('Failed to load departments.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(empty); setEditing(null); setError(''); setModal(true); };
  const openEdit = (row) => { setForm({ name: row.name, baseSalary: row.baseSalary }); setEditing(row.id); setError(''); setModal(true); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const payload = { name: form.name, baseSalary: parseFloat(form.baseSalary) };
      if (editing) await departmentApi.update(editing, payload);
      else await departmentApi.create(payload);
      setModal(false); load();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed.');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await departmentApi.delete(confirm); setConfirm(null); load(); }
    catch (err) { alert(err.response?.data?.message || 'Delete failed.'); }
  };

  const columns = [
    { key: 'id', label: '#' },
    { key: 'name', label: 'Department Name' },
    { key: 'baseSalary', label: 'Base Salary', render: (r) => `৳${Number(r.baseSalary).toLocaleString()}` },
    { key: 'employees', label: 'Employees', render: (r) => <Badge label={r.employees?.length ?? 0} color="blue" /> },
    { key: 'actions', label: 'Actions', render: (r) => (
      <div className="flex gap-2">
        <Btn size="sm" variant="secondary" onClick={() => openEdit(r)}>Edit</Btn>
        <Btn size="sm" variant="danger" onClick={() => setConfirm(r.id)}>Delete</Btn>
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Departments" sub="Manage departments and base salaries"
        action={<Btn onClick={openCreate}>+ New Department</Btn>} />

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
        <Table columns={columns} data={data} loading={loading} />
      </div>

      {/* Create/Edit Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Department' : 'New Department'}>
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          {error && <Alert message={error} />}
          <FormField label="Department Name">
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g. Engineering" />
          </FormField>
          <FormField label="Base Salary (৳)">
            <Input type="number" step="0.01" value={form.baseSalary} onChange={(e) => setForm({ ...form, baseSalary: e.target.value })} required placeholder="e.g. 5000" />
          </FormField>
          <div className="flex gap-3 justify-end pt-2">
            <Btn type="button" variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</Btn>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!confirm} onClose={() => setConfirm(null)} onConfirm={handleDelete}
        message="Delete this department? This cannot be undone." />
    </div>
  );
}
