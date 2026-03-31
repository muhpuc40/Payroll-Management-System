import React, { useState, useEffect } from 'react';
import { employeeApi, departmentApi } from '../../api/apiClient';
import { Table, Modal, ConfirmModal, PageHeader, Btn, FormField, Input, Select, Alert, Badge, Card } from '../../components';

const empty = { username: '', email: '', firstName: '', lastName: '', phone: '', position: '', departmentId: '', hireDate: '' };

export default function EmployeesPage() {
  const [data, setData] = useState([]);
  const [depts, setDepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [created, setCreated] = useState(null); // { username, generatedPassword }

  const load = async () => {
    setLoading(true);
    try {
      const [e, d] = await Promise.all([employeeApi.getAll(), departmentApi.getAll()]);
      setData(e.data); setDepts(d.data);
    } catch { setError('Failed to load.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(empty); setEditing(null); setError(''); setModal(true); };
  const openEdit = (row) => {
    setForm({
      firstName: row.firstName, lastName: row.lastName, email: row.email,
      phone: row.phone, position: row.position,
      departmentId: row.department?.id ?? row.departmentId,
      hireDate: row.hireDate?.substring(0, 10),
    });
    setEditing(row.id); setError(''); setModal(true);
  };

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSave = async (ev) => {
    ev.preventDefault(); setSaving(true); setError('');
    try {
      if (editing) {
        const payload = { firstName: form.firstName, lastName: form.lastName, email: form.email, phone: form.phone, position: form.position, departmentId: Number(form.departmentId), hireDate: form.hireDate };
        await employeeApi.update(editing, payload);
        setModal(false); load();
      } else {
        const payload = { ...form, departmentId: Number(form.departmentId) };
        const res = await employeeApi.create(payload);
        setModal(false);
        setCreated(res.data);
        load();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed.');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await employeeApi.delete(confirm); setConfirm(null); load(); }
    catch (err) { alert(err.response?.data?.message || 'Delete failed.'); }
  };

  const columns = [
    { key: 'id', label: '#' },
    { key: 'name', label: 'Name', render: r => `${r.firstName} ${r.lastName}` },
    { key: 'email', label: 'Email' },
    { key: 'position', label: 'Position' },
    { key: 'department', label: 'Department', render: r => r.department?.name ?? '—' },
    { key: 'isActive', label: 'Status', render: r => <Badge label={r.isActive ? 'Active' : 'Inactive'} color={r.isActive ? 'green' : 'red'} /> },
    { key: 'actions', label: 'Actions', render: r => (
      <div className="flex gap-2">
        <Btn size="sm" variant="secondary" onClick={() => openEdit(r)}>Edit</Btn>
        <Btn size="sm" variant="danger" onClick={() => setConfirm(r.id)}>Deactivate</Btn>
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Employees" sub="Manage employee accounts"
        action={<Btn onClick={openCreate}>+ New Employee</Btn>} />

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
        <Table columns={columns} data={data} loading={loading} />
      </div>

      {/* Create/Edit Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Employee' : 'New Employee'} size="lg">
        <form onSubmit={handleSave} className="grid grid-cols-2 gap-4">
          {error && <div className="col-span-2"><Alert message={error} /></div>}
          {!editing && <>
            <FormField label="Username">
              <Input value={form.username} onChange={f('username')} required placeholder="e.g. john.doe" />
            </FormField>
            <FormField label="Email">
              <Input type="email" value={form.email} onChange={f('email')} required placeholder="john@company.com" />
            </FormField>
          </>}
          {editing && <div className="col-span-2">
            <FormField label="Email">
              <Input type="email" value={form.email} onChange={f('email')} required />
            </FormField>
          </div>}
          <FormField label="First Name">
            <Input value={form.firstName} onChange={f('firstName')} required placeholder="John" />
          </FormField>
          <FormField label="Last Name">
            <Input value={form.lastName} onChange={f('lastName')} required placeholder="Doe" />
          </FormField>
          <FormField label="Phone">
            <Input value={form.phone} onChange={f('phone')} placeholder="+880..." />
          </FormField>
          <FormField label="Position">
            <Input value={form.position} onChange={f('position')} required placeholder="Software Engineer" />
          </FormField>
          <FormField label="Department">
            <Select value={form.departmentId} onChange={f('departmentId')} required>
              <option value="">Select department</option>
              {depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Hire Date">
            <Input type="date" value={form.hireDate} onChange={f('hireDate')} required />
          </FormField>
          <div className="col-span-2 flex gap-3 justify-end pt-2">
            <Btn type="button" variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Update' : 'Create Employee'}</Btn>
          </div>
        </form>
      </Modal>

      {/* Generated password modal */}
      <Modal open={!!created} onClose={() => setCreated(null)} title="Employee Created ✅" size="sm">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-slate-600">Share these credentials securely with the employee. The password will <strong>not</strong> be shown again.</p>
          <div className="bg-slate-50 rounded-xl p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Username</span>
              <span className="font-semibold text-slate-800">{created?.username}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Password</span>
              <span className="font-mono font-bold text-indigo-700 text-base">{created?.generatedPassword}</span>
            </div>
          </div>
          <Alert type="info" message="Employee must change password on first login." />
          <Btn onClick={() => setCreated(null)} className="w-full justify-center">Done</Btn>
        </div>
      </Modal>

      <ConfirmModal open={!!confirm} onClose={() => setConfirm(null)} onConfirm={handleDelete}
        message="Deactivate this employee? They will no longer be able to log in." />
    </div>
  );
}
