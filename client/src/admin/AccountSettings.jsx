import React, { useState } from 'react';
import { KeyRound, Loader2, Save, ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { authService } from '../services/authService';
import { extractErrorMessage } from '../services/api';
import { FormField } from './components/FormField';
import { formatDate } from '../utils/formatters';

export function AccountSettings() {
  const { admin, setAdmin } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState(admin?.name || '');
  const [savingName, setSavingName] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleUpdateAccount = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Display name is required.');
      return;
    }
    setSavingName(true);
    try {
      const updated = await authService.updateAccount({ name: name.trim() });
      setAdmin(updated);
      toast.success('Account name updated.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update account.'));
    } finally {
      setSavingName(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword.length < 10) {
      toast.error('New password must be at least 10 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await authService.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password updated. Active sessions have been refreshed.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update password.'));
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Account Settings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage your administrator account and security credentials.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleUpdateAccount} className="glass-card space-y-5 p-6">
          <div className="flex items-center gap-3 border-b border-white/[0.07] pb-4">
            <ShieldCheck className="h-5 w-5 text-indigo-300" aria-hidden="true" />
            <h2 className="text-base font-bold text-white">Administrator Profile</h2>
          </div>

          <FormField label="Email Address" htmlFor="accEmail" hint="Managed via server seed script">
            <input
              id="accEmail"
              type="email"
              value={admin?.email || ''}
              disabled
              className="input-field"
            />
          </FormField>

          <FormField label="Display Name" htmlFor="accName" required>
            <input
              id="accName"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
            />
          </FormField>

          {admin?.lastLoginAt && (
            <p className="text-xs text-slate-400">
              Last login:{' '}
              {formatDate(admin.lastLoginAt, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          )}

          <button type="submit" disabled={savingName} className="btn-primary !py-2">
            {savingName ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Name
          </button>
        </form>

        <form onSubmit={handlePasswordChange} className="glass-card space-y-5 p-6">
          <div className="flex items-center gap-3 border-b border-white/[0.07] pb-4">
            <KeyRound className="h-5 w-5 text-violet-300" aria-hidden="true" />
            <h2 className="text-base font-bold text-white">Change Password</h2>
          </div>

          <FormField label="Current Password" htmlFor="curPass" required>
            <input
              id="curPass"
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="input-field"
            />
          </FormField>

          <FormField label="New Password" htmlFor="newPass" required hint="Minimum 10 characters">
            <input
              id="newPass"
              type="password"
              required
              minLength={10}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="input-field"
            />
          </FormField>

          <FormField label="Confirm New Password" htmlFor="confirmPass" required>
            <input
              id="confirmPass"
              type="password"
              required
              minLength={10}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input-field"
            />
          </FormField>

          <button type="submit" disabled={savingPassword} className="btn-primary !py-2">
            {savingPassword ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <KeyRound className="h-4 w-4" />
            )}
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
