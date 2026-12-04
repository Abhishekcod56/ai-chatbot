
'use client';

import { useEffect, useState } from 'react';
import Shell from '../../components/Shell';
import { api } from '../../lib/api';

// Keep this component outside Profile to prevent input focus loss.
function PasswordField({
  label,
  value,
  onChange,
  visible,
  toggleVisibility,
  placeholder
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-300">
        {label}
      </label>

      <div className="relative">
        <input
          type={visible ? 'text' : 'password'}
          className="w-full rounded-xl border border-white/10 bg-slate-800 p-3 pr-12 outline-none transition focus:border-violet-500"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
        />

        <button
          type="button"
          onClick={toggleVisibility}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-white"
        >
          {visible ? (
            // Open eye: password is visible
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          ) : (
            // Crossed-out eye: password is hidden
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 3l18 18" />
              <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
              <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1-1.3 2.3-2.5 3.4" />
              <path d="M6.2 6.2C3.9 7.6 2.6 9.8 2 12c.5 1.3 1.7 3.2 3.8 4.7A10.4 10.4 0 0 0 12 19c1.1 0 2.1-.2 3-.5" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}

export default function Profile() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await api('/auth/me');
        setName(data.user.name || '');
        setEmail(data.user.email || '');
      } catch (err) {
        setError(err.message || 'Could not load profile');
      }
    }

    loadProfile();
  }, []);

  async function saveProfile(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      await api('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name })
      });

      setMessage('Profile updated successfully!');
    } catch (err) {
      setError(err.message || 'Profile update failed');
    } finally {
      setLoading(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setMessage('');
    setError('');

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    if (currentPassword === newPassword) {
      setError('New password must be different from your current password.');
      return;
    }

    setPasswordLoading(true);

    try {
      await api('/auth/password', {
        method: 'PATCH',
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });

      setMessage('Password changed successfully!');

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
    } catch (err) {
      setError(err.message || 'Password change failed');
    } finally {
      setPasswordLoading(false);
    }
  }

  return (
    <Shell>
      <div className="mx-auto max-w-3xl space-y-8">

        {/* Page heading */}
        <div>
          <h1 className="text-3xl font-bold text-white">
            My Profile
          </h1>
          <p className="mt-2 text-slate-400">
            Manage your personal information and account security.
          </p>
        </div>

        {/* Profile information */}
        <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-xl">
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-violet-600 text-2xl font-bold text-white">
              {name ? name.charAt(0).toUpperCase() : 'U'}
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white">
                {name || 'Loading...'}
              </h2>
              <p className="text-sm text-slate-400">
                {email}
              </p>
            </div>
          </div>

          <form onSubmit={saveProfile} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Full Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                required
                className="w-full rounded-xl border border-white/10 bg-slate-800 p-3 text-white outline-none transition focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-slate-800/60 p-3 text-slate-400 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>

        {/* Change password */}
        <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-xl">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-white">
              Change Password
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Update your password to keep your account secure.
            </p>
          </div>

          <form onSubmit={changePassword} className="space-y-5">
            <PasswordField
              label="Current Password"
              value={currentPassword}
              onChange={setCurrentPassword}
              visible={showCurrent}
              toggleVisibility={() => setShowCurrent(!showCurrent)}
              placeholder="Enter current password"
            />

            <PasswordField
              label="New Password"
              value={newPassword}
              onChange={setNewPassword}
              visible={showNew}
              toggleVisibility={() => setShowNew(!showNew)}
              placeholder="Enter new password"
            />

            <PasswordField
              label="Confirm New Password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              visible={showConfirm}
              toggleVisibility={() => setShowConfirm(!showConfirm)}
              placeholder="Confirm new password"
            />

            <p className="text-xs text-slate-500">
              Your new password must contain at least 8 characters.
            </p>

            <button
              type="submit"
              disabled={passwordLoading}
              className="rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {passwordLoading ? 'Updating...' : 'Change Password'}
            </button>
          </form>
        </div>

        {/* Status messages */}
        {message && (
          <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
            {message}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

      </div>
    </Shell>
  );
}
