import React, { useEffect, useState } from 'react';
import { Globe, Lock, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../lib/localApi';

export function AdminAuthGate({ children }: { children: React.ReactNode }) {
  const { adminToken, setAdminSession, navigate, settings, toggleLang, t } = useStore();
  const [checking, setChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [envPasscodeConfigured, setEnvPasscodeConfigured] = useState(false);

  const [name, setName] = useState('Ahmed');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const check = async () => {
      try {
        const res = await apiFetch('/api/admin/auth/status');
        if (res.ok && active) {
          const data = await res.json();
          setNeedsSetup(Boolean(data.needsSetup));
          setEnvPasscodeConfigured(Boolean(data.envPasscodeConfigured));
        }
      } finally {
        if (active) setChecking(false);
      }
    };
    check();
    return () => {
      active = false;
    };
  }, []);

  if (adminToken) {
    return <>{children}</>;
  }

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await apiFetch('/api/admin/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Setup failed.');
      setAdminSession(data.token, data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to claim admin account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await apiFetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid credentials.');
      setAdminSession(data.token, data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-5 sm:p-8 space-y-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={settings?.general.logoUrl || '/assets/aistudio/image_f3d125c1.png'}
              alt="13PlayX"
              className="w-10 h-10 rounded-lg bg-black object-cover"
            />
            <div>
              <h1 className="font-display text-xl font-extrabold tracking-tight">{t('adminTitle')}</h1>
              <p className="text-xs text-zinc-400">{t('adminSub')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={t('langSwitchAria')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-700 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{t('langSwitchBtn')}</span>
            </button>
            <Lock className="w-5 h-5 text-zinc-500" />
          </div>
        </div>

        {checking ? (
          <div className="py-10 text-center text-sm text-zinc-400">{t('adminSecurityCheck')}</div>
        ) : needsSetup ? (
          <form onSubmit={handleSetup} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--brand-accent)' }} />
              <span>{t('adminFirstSetupNotice')}</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">{t('adminNameLabel')}</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white focus:outline-none focus:border-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">{t('adminEmailLabel')}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@13playx.com"
                className="w-full h-11 px-3.5 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white focus:outline-none focus:border-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">{t('adminPasswordLabel')}</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white focus:outline-none focus:border-white"
              />
            </div>

            {error && <p className="text-xs text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-lg font-display font-bold text-sm text-zinc-950 cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: 'var(--brand-accent)' }}
            >
              {submitting ? t('adminClaimingBtn') : t('adminClaimBtn')}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            {envPasscodeConfigured && (
              <p className="text-xs text-zinc-400">{t('adminEnvPasscodeHint')}</p>
            )}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">{t('adminEmailLabel')}</label>
              <input
                type="email"
                required={!envPasscodeConfigured}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@13playx.com"
                className="w-full h-11 px-3.5 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white focus:outline-none focus:border-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">{t('adminPasscodeLabel')}</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white focus:outline-none focus:border-white"
              />
            </div>

            {error && <p className="text-xs text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-lg font-display font-bold text-sm text-zinc-950 cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: 'var(--brand-accent)' }}
            >
              {submitting ? t('adminSigningInBtn') : t('adminSignInBtn')}
            </button>
          </form>
        )}

        <div className="pt-2 border-t border-zinc-800 text-center">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-xs text-zinc-400 hover:text-white cursor-pointer"
          >
            {t('adminBackStore')}
          </button>
        </div>
      </div>
    </div>
  );
}
