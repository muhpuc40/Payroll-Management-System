import React, { useState } from 'react';
import { authApi } from '../../api/apiClient';
import { useAuth } from '../../context/AuthContext';
import { Card, Btn, FormField, Input, Alert } from '../../components';

export default function ChangePasswordPage() {
  const { updateUser } = useAuth();
  const [form, setForm]     = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError]   = useState('');

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setError(''); setSuccess('');

    if (form.newPassword !== form.confirm) {
      setError('New passwords do not match.'); return;
    }
    if (form.newPassword.length < 6) {
      setError('New password must be at least 6 characters.'); return;
    }

    setLoading(true);
    try {
      await authApi.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setSuccess('Password changed successfully! You can now use your new password.');
      updateUser({ mustChangePassword: false });
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password.');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Change Password</h1>
        <p className="text-sm text-slate-500 mt-0.5">Update your account password</p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error   && <Alert type="error"   message={error} />}
          {success && <Alert type="success" message={success} />}

          <FormField label="Current Password">
            <Input
              type="password"
              value={form.currentPassword}
              onChange={f('currentPassword')}
              required
              placeholder="Your current password"
              autoComplete="current-password"
            />
          </FormField>

          <FormField label="New Password">
            <Input
              type="password"
              value={form.newPassword}
              onChange={f('newPassword')}
              required
              placeholder="At least 6 characters"
              autoComplete="new-password"
            />
          </FormField>

          <FormField label="Confirm New Password">
            <Input
              type="password"
              value={form.confirm}
              onChange={f('confirm')}
              required
              placeholder="Repeat new password"
              autoComplete="new-password"
            />
          </FormField>

          {/* Password strength hints */}
          <ul className="text-xs text-slate-400 space-y-0.5 pl-1">
            <li className={form.newPassword.length >= 6 ? 'text-emerald-500' : ''}>
              {form.newPassword.length >= 6 ? '✓' : '○'} At least 6 characters
            </li>
            <li className={form.newPassword === form.confirm && form.confirm ? 'text-emerald-500' : ''}>
              {form.newPassword === form.confirm && form.confirm ? '✓' : '○'} Passwords match
            </li>
          </ul>

          <Btn type="submit" disabled={loading} className="w-full justify-center mt-2">
            {loading ? 'Changing…' : 'Change Password'}
          </Btn>
        </form>
      </Card>
    </div>
  );
}
