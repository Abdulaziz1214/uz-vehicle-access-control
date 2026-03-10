import { useEffect } from 'react';
import clsx from 'clsx';
import { useToastStore } from '@/store/toastStore';

export const ToastViewport = () => {
  const { toasts, removeToast } = useToastStore();

  useEffect(() => {
    const timers = toasts.map((toast) =>
      window.setTimeout(() => {
        removeToast(toast.id);
      }, 3200)
    );

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [removeToast, toasts]);

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-3">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={clsx(
            'rounded-2xl border px-4 py-3 text-sm font-semibold shadow-panel backdrop-blur',
            toast.tone === 'success' && 'border-emerald-300/40 bg-emerald-500/85',
            toast.tone === 'error' && 'border-red-300/40 bg-red-500/90',
            toast.tone === 'info' && 'border-slate-300/20 bg-slate-800/90'
          )}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
};
