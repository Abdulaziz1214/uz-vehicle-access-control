import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { isValidUzbekistanPlate, normalizePlate } from '@shared/index';
import { apiClient } from '@/api/client';
import { AdminLoginForm } from '@/components/AdminLoginForm';
import { useAdminAuthStore } from '@/store/adminAuthStore';
import { useToastStore } from '@/store/toastStore';
import type { BlockedPlate } from '@/types';

export const AdminPage = () => {
  const password = useAdminAuthStore((state) => state.password);
  const clearPassword = useAdminAuthStore((state) => state.clearPassword);
  const pushToast = useToastStore((state) => state.pushToast);
  const [items, setItems] = useState<BlockedPlate[]>([]);
  const [search, setSearch] = useState('');
  const [manualPlate, setManualPlate] = useState('');
  const [ocrPreview, setOcrPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingList, setLoadingList] = useState(false);

  const fetchList = async () => {
    if (!password) {
      return;
    }

    setLoadingList(true);

    try {
      const response = await apiClient.fetchBlockedPlates(search);
      setItems(response);
    } catch (error) {
      if (error instanceof Error && error.message === 'Unauthorized') {
        clearPassword();
      }
      pushToast({ tone: 'error', message: error instanceof Error ? error.message : 'Failed to load list' });
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    void fetchList();
  }, [password]);

  const filteredItems = useMemo(() => {
    const normalizedSearch = normalizePlate(search);
    return items.filter((item) => item.plate.includes(normalizedSearch));
  }, [items, search]);

  const addPlate = async (value: string, source: 'manual' | 'image') => {
    const normalized = normalizePlate(value);

    if (!isValidUzbekistanPlate(normalized)) {
      pushToast({ tone: 'error', message: 'Invalid Uzbekistan plate format' });
      return;
    }

    setSaving(true);

    try {
      const created = await apiClient.createBlockedPlate({
        plate: normalized,
        originalInput: value,
        source
      });
      setItems((current) => [created, ...current]);
      setManualPlate('');
      setOcrPreview('');
      pushToast({ tone: 'success', message: `Blocked ${created.plate}` });
    } catch (error) {
      pushToast({ tone: 'error', message: error instanceof Error ? error.message : 'Failed to add plate' });
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setUploading(true);

    try {
      const response = await apiClient.uploadPlateImage(file);
      setOcrPreview(response.bestCandidate?.normalized ?? '');
      pushToast({
        tone: response.bestCandidate ? 'success' : 'info',
        message: response.bestCandidate ? `Detected ${response.bestCandidate.normalized}` : 'No strong plate candidate found'
      });
    } catch (error) {
      pushToast({ tone: 'error', message: error instanceof Error ? error.message : 'OCR upload failed' });
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiClient.deleteBlockedPlate(id);
      setItems((current) => current.filter((item) => item.id !== id));
      pushToast({ tone: 'success', message: 'Blocked plate removed' });
    } catch (error) {
      pushToast({ tone: 'error', message: error instanceof Error ? error.message : 'Delete failed' });
    }
  };

  if (!password) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <AdminLoginForm />
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-5 sm:px-6">
      <section className="mx-auto max-w-7xl space-y-5">
        <header className="flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-black/20 p-5 shadow-panel backdrop-blur md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.26em] text-accent">Admin</p>
            <h1 className="mt-2 font-display text-4xl font-bold">Blocked Plates</h1>
            <p className="mt-2 text-sm text-white/70">Add, search, validate, and remove blocked vehicles.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/" className="rounded-2xl border border-white/10 px-4 py-3 text-sm font-semibold text-white/85">
              Back to scanner
            </Link>
            <button onClick={clearPassword} className="rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-950">
              Lock admin
            </button>
          </div>
        </header>

        <section className="grid gap-5 xl:grid-cols-[22rem_minmax(0,1fr)]">
          <div className="space-y-5">
            <div className="rounded-[2rem] border border-white/10 bg-black/20 p-5 shadow-panel backdrop-blur">
              <h2 className="font-display text-2xl font-semibold">Add manually</h2>
              <input
                value={manualPlate}
                onChange={(event) => setManualPlate(event.target.value)}
                placeholder="01A123BC"
                className="mt-4 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-base"
              />
              <button
                onClick={() => void addPlate(manualPlate, 'manual')}
                disabled={saving || !manualPlate}
                className="mt-4 w-full rounded-2xl bg-accent px-4 py-3 font-bold text-slate-950 disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Add blocked plate'}
              </button>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-black/20 p-5 shadow-panel backdrop-blur">
              <h2 className="font-display text-2xl font-semibold">Add from image</h2>
              <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-slate-950/40 px-4 py-6 text-center text-sm text-white/70">
                <span>Upload a photo with a license plate</span>
                <span className="mt-1 text-xs text-white/45">JPEG, PNG, WEBP up to 6 MB</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
              <input
                value={ocrPreview}
                onChange={(event) => setOcrPreview(event.target.value)}
                placeholder="OCR result appears here"
                className="mt-4 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-base"
              />
              <button
                onClick={() => void addPlate(ocrPreview, 'image')}
                disabled={saving || uploading || !ocrPreview}
                className="mt-4 w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 font-bold text-white disabled:opacity-60"
              >
                {uploading ? 'Extracting...' : saving ? 'Saving...' : 'Confirm OCR plate'}
              </button>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-black/20 p-5 shadow-panel backdrop-blur">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <h2 className="font-display text-2xl font-semibold">Current blocked list</h2>
              <div className="flex gap-3">
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search plate"
                  className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm"
                />
                <button
                  onClick={() => void fetchList()}
                  className="rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-950"
                >
                  {loadingList ? 'Loading...' : 'Refresh'}
                </button>
              </div>
            </div>

            <div className="mt-5 overflow-hidden rounded-[1.5rem] border border-white/10">
              <table className="min-w-full divide-y divide-white/10 text-left text-sm">
                <thead className="bg-white/5 text-white/65">
                  <tr>
                    <th className="px-4 py-3 font-medium">Plate</th>
                    <th className="px-4 py-3 font-medium">Source</th>
                    <th className="px-4 py-3 font-medium">Added</th>
                    <th className="px-4 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredItems.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-white/50">
                        No blocked plates found.
                      </td>
                    </tr>
                  )}
                  {filteredItems.map((item) => (
                    <tr key={item.id} className="bg-black/10">
                      <td className="px-4 py-4 font-display text-lg">{item.plate}</td>
                      <td className="px-4 py-4 uppercase text-white/65">{item.source}</td>
                      <td className="px-4 py-4 text-white/65">{new Date(item.createdAt).toLocaleString()}</td>
                      <td className="px-4 py-4">
                        <button onClick={() => void handleDelete(item.id)} className="rounded-xl bg-red-500/90 px-3 py-2 font-semibold text-white">
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
};
