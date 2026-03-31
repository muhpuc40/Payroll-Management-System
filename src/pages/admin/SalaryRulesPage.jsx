import React, { useState, useEffect } from 'react';
import { salaryRuleApi } from '../../api/apiClient';
import { Table, Modal, ConfirmModal, PageHeader, Btn, FormField, Input, Select, Alert, Badge } from '../../components';

const empty = { name: '', conditionType: 'Absent', threshold: 1, penaltyDays: 1, isActive: true };

export default function SalaryRulesPage() {
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState(empty);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');
  const [confirm, setConfirm] = useState(null);

  const load = async () => {
    setLoading(true);
    try { const r = await salaryRuleApi.getAll(); setData(r.data); }
    catch { setError('Failed to load.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(empty); setEditing(null); setError(''); setModal(true); };
  const openEdit = (row) => {
    setForm({ name: row.name, conditionType: row.conditionType, threshold: row.threshold, penaltyDays: row.penaltyDays, isActive: row.isActive });
    setEditing(row.id); setError(''); setModal(true);
  };

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSave = async (ev) => {
    ev.preventDefault(); setSaving(true); setError('');
    try {
      const payload = { ...form, threshold: Number(form.threshold), penaltyDays: parseFloat(form.penaltyDays) };
      if (editing) await salaryRuleApi.update(editing, payload);
      else await salaryRuleApi.create(payload);
      setModal(false); load();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed.');
    } finally { setSaving(false); }
  };

  const handleToggle = async (id) => {
    try { await salaryRuleApi.toggle(id); load(); }
    catch { alert('Failed to toggle.'); }
  };

  const handleDelete = async () => {
    try { await salaryRuleApi.delete(confirm); setConfirm(null); load(); }
    catch { alert('Delete failed.'); }
  };

  const columns = [
    { key: 'id', label: '#' },
    { key: 'name', label: 'Rule Name' },
    { key: 'conditionType', label: 'Condition', render: r => <Badge label={r.conditionType} color={r.conditionType === 'Absent' ? 'red' : 'yellow'} /> },
    { key: 'threshold',   label: 'Threshold', render: r => `${r.threshold} occurrence(s)` },
    { key: 'penaltyDays', label: 'Penalty',   render: r => `${r.penaltyDays} day(s) salary` },
    { key: 'isActive',    label: 'Status',    render: r => <Badge label={r.isActive ? 'Active' : 'Inactive'} color={r.isActive ? 'green' : 'red'} /> },
    { key: 'actions', label: 'Actions', render: r => (
      <div className="flex gap-2">
        <Btn size="sm" variant="secondary" onClick={() => openEdit(r)}>Edit</Btn>
        <Btn size="sm" variant={r.isActive ? 'warning' : 'success'} onClick={() => handleToggle(r.id)}>
          {r.isActive ? 'Disable' : 'Enable'}
        </Btn>
        <Btn size="sm" variant="danger" onClick={() => setConfirm(r.id)}>Delete</Btn>
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Salary Rules" sub="Configure dynamic attendance penalty rules"
        action={<Btn onClick={openCreate}>+ New Rule</Btn>} />

      {/* Example hint */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3 mb-4 text-sm text-indigo-700">
        <strong>Examples:</strong> "Absent, threshold=1, penalty=1 day" → each absence deducts 1 day's salary. &nbsp;
        "Late, threshold=3, penalty=1 day" → every 3 late marks deduct 1 day's salary.
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
        <Table columns={columns} data={data} loading={loading} />
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Rule' : 'New Salary Rule'}>
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          {error && <Alert message={error} />}
          <FormField label="Rule Name">
            <Input value={form.name} onChange={f('name')} required placeholder="e.g. Absent Penalty" />
          </FormField>
          <FormField label="Condition Type">
            <Select value={form.conditionType} onChange={f('conditionType')}>
              <option value="Absent">Absent</option>
              <option value="Late">Late</option>
            </Select>
          </FormField>
          <FormField label="Threshold (occurrences to trigger)">
            <Input type="number" min="1" value={form.threshold} onChange={f('threshold')} required />
          </FormField>
          <FormField label="Penalty Days (days of salary to deduct per trigger)">
            <Input type="number" step="0.5" min="0.5" value={form.penaltyDays} onChange={f('penaltyDays')} required />
          </FormField>
          <div className="flex gap-3 justify-end pt-2">
            <Btn type="button" variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Rule'}</Btn>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!confirm} onClose={() => setConfirm(null)} onConfirm={handleDelete}
        message="Delete this salary rule permanently?" />
    </div>
  );
}
