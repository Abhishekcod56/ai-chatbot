
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, setToken } from '../../lib/api';

export default function Register() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  async function handleRegister(e) {
    e.preventDefault();
    setError('');

    try {
      const data = await api('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
      });

      setToken(data.token);
      router.push('/');
    } catch (err) {
      setError(err.message || 'Registration failed');
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080d18] p-5 text-white">
      <form
        onSubmit={handleRegister}
        className="w-full max-w-md space-y-5 rounded-2xl border border-white/10 bg-[#101827] p-8"
      >
        <h1 className="text-3xl font-bold">
          Create Account
        </h1>

        <input
          className="w-full rounded-xl bg-slate-800 p-3"
          placeholder="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          className="w-full rounded-xl bg-slate-800 p-3"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <div className="relative">
          <input
            className="w-full rounded-xl bg-slate-800 p-3 pr-12"
            type={showPassword ? 'text' : 'password'}
            placeholder="Password (minimum 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
          >
            {showPassword ? (
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            ) : (
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 3l18 18" />
                <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1-1.3 2.3-2.5 3.4" />
                <path d="M6.2 6.2C3.9 7.6 2.6 9.8 2 12c.5 1.3 1.7 3.2 3.8 4.7A10.4 10.4 0 0 0 12 19c1.1 0 2.1-.2 3-.5" />
              </svg>
            )}
          </button>
        </div>

        {error && (
          <p className="text-red-400">{error}</p>
        )}

        <button
          type="submit"
          className="w-full rounded-xl bg-violet-600 p-3 font-semibold"
        >
          Create Account
        </button>

        <p className="text-sm text-slate-400">
          Already registered?{' '}
          <Link className="text-violet-400" href="/login">
            Login
          </Link>
        </p>
      </form>
    </main>
  );
}
