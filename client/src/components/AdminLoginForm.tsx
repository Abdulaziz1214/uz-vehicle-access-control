import { useState } from 'react';
import { apiClient } from '@/api/client';
import { useAdminAuthStore } from '@/store/adminAuthStore';
import { useToastStore } from '@/store/toastStore';

export const AdminLoginForm = () => {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuthPassword = useAdminAuthStore((state) => state.setPassword);
  const pushToast = useToastStore((state) => state.pushToast);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    try {
      await apiClient.login(password);
      setAuthPassword(password);
      pushToast({ tone: 'success', message: 'Admin access granted' });
    } catch (error) {
      pushToast({
        tone: 'error',
        message: error instanceof Error ? error.message : 'Unable to login'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-md rounded-[2rem] border border-white/10 bg-black/20 p-6 shadow-panel backdrop-blur"
    >
      <p className="text-sm uppercase tracking-[0.24em] text-accent">Admin gate</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Blocked plate console</h1>
      <p className="mt-3 text-sm text-white/70">Prototype protection only. Use the password from server environment.</p>
      <label className="mt-6 block text-sm font-medium text-white/80">
        Password
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-base outline-none ring-0 placeholder:text-white/25"
          placeholder="Enter admin password"
        />
      </label>
      <button
        type="submit"
        disabled={loading || !password}
        className="mt-5 w-full rounded-2xl bg-accent px-4 py-3 font-bold text-slate-950 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Checking...' : 'Unlock admin'}
      </button>
    </form>
  );
};
