import React, { useState, useEffect } from 'react';
import { departmentApi, employeeApi } from '../../api/apiClient';
import { Table, Modal, ConfirmModal, PageHeader, Btn, FormField, Input, Select, Alert, Badge } from '../../components';

/**
 * Generic scoped CRUD page for Allowance, Bonus, Deduction.
 * Props:
 *   title, apiModule, extraFields (array of field configs beyond scope fields)
 */
export default function ScopedCrudPage({ title, apiModule, extraFields = [], columns: extraCols = [] }) {
  const [data, setData]       = useState([]);
  const [depts, setDepts]     = useState([]);
  const [emps, setEmps]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({});
  const [editing, setEditing] = useState(null);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');
  const [confirm, setConfirm] = useState(null);

  const defaultForm = () => {
    const base = { scope: 'Global', departmentId: '', employeeId: '' };
    extraFields.forEach(f => { base[f.key] = f.default ?? ''; });
    return base;
  };

  const load = async () => {
    setLoading(true);
    try {
      const [main, d, e] = await Promise.all([apiModule.getAll(), departmentApi.getAll(), employeeApi.getAll()]);
      setData(main.data); setDepts(d.data); setEmps(e.data);
    } catch { setError('Failed to load.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(defaultForm()); setEditing(null); setError(''); setModal(true); };
  const openEdit = (row) => {
    const f = { scope: row.scope, departmentId: row.departmentId ?? '', employeeId: row.employeeId ?? '' };
    extraFields.forEach(ef => { f[ef.key] = row[ef.key] ?? ''; });
    setForm(f); setEditing(row.id); setError(''); setModal(true);
  };

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const buildPayload = () => {
    const p = { scope: form.scope };
    if (form.scope === 'Department') p.departmentId = Number(form.departmentId);
    if (form.scope === 'Individual') p.employeeId   = Number(form.employeeId);
    extraFields.forEach(ef => {
      p[ef.key] = ef.type === 'number' ? (ef.isFloat ? parseFloat(form[ef.key]) : Number(form[ef.key])) : form[ef.key];
    });
    return p;
  };

  const handleSave = async (ev) => {
    ev.preventDefault(); setSaving(true); setError('');
    try {
      const payload = buildPayload();
      if (editing) await apiModule.update(editing, payload);
      else await apiModule.create(payload);
      setModal(false); load();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed.');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await apiModule.delete(confirm); setConfirm(null); load(); }
    catch (err) { alert(err.response?.data?.message || 'Delete failed.'); }
  };

  const scopeBadge = (scope) => {
    const map = { Global: 'indigo', Department: 'blue', Individual: 'green' };
    return <Badge label={scope} color={map[scope] || 'slate'} />;
  };

  const columns = [
    { key: 'id', label: '#' },
    ...extraCols,
    { key: 'scope', label: 'Scope', render: r => scopeBadge(r.scope) },
    { key: 'target', label: 'Target', render: r =>
      r.scope === 'Department' ? (r.department?.name ?? '—') :
      r.scope === 'Individual' ? `${r.employee?.firstName ?? ''} ${r.employee?.lastName ?? ''}`.trim() || '—' : 'All'
    },
    { key: 'actions', label: 'Actions', render: r => (
      <div className="flex gap-2">
        <Btn size="sm" variant="secondary" onClick={() => openEdit(r)}>Edit</Btn>
        <Btn size="sm" variant="danger" onClick={() => setConfirm(r.id)}>Delete</Btn>
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title={title} sub={`Manage ${title.toLowerCase()}`}
        action={<Btn onClick={openCreate}>+ New {title.slice(0, -1)}</Btn>} />

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
        <Table columns={columns} data={data} loading={loading} />
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? `Edit ${title.slice(0, -1)}` : `New ${title.slice(0, -1)}`}>
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          {error && <Alert message={error} />}

          {/* Extra fields */}
          {extraFields.map(ef => (
            <FormField key={ef.key} label={ef.label}>
              {ef.options ? (
                <Select value={form[ef.key]} onChange={set(ef.key)} required>
                  {ef.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </Select>
              ) : (
                <Input type={ef.type || 'text'} step={ef.isFloat ? '0.01' : undefined}
                  value={form[ef.key]} onChange={set(ef.key)} required placeholder={ef.placeholder} />
              )}
            </FormField>
          ))}

          {/* Scope */}
          <FormField label="Scope">
            <Select value={form.scope} onChange={set('scope')} required>
              <option value="Global">Global (all employees)</option>
              <option value="Department">Department</option>
              <option value="Individual">Individual Employee</option>
            </Select>
          </FormField>

          {form.scope === 'Department' && (
            <FormField label="Department">
              <Select value={form.departmentId} onChange={set('departmentId')} required>
                <option value="">Select department</option>
                {depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            </FormField>
          )}

          {form.scope === 'Individual' && (
            <FormField label="Employee">
              <Select value={form.employeeId} onChange={set('employeeId')} required>
                <option value="">Select employee</option>
                {emps.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
              </Select>
            </FormField>
          )}

          <div className="flex gap-3 justify-end pt-2">
            <Btn type="button" variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</Btn>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!confirm} onClose={() => setConfirm(null)} onConfirm={handleDelete}
        message={`Delete this ${title.slice(0, -1).toLowerCase()}?`} />
    </div>
  );
}
