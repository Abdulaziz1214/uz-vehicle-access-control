import { Link } from 'react-router-dom';
import { RecentHistory } from '@/components/RecentHistory';
import { StatusOverlay } from '@/components/StatusOverlay';
import { useCameraPlateScanner } from '@/hooks/useCameraPlateScanner';

export const ScannerPage = () => {
  const { videoRef, canvasRef, scanState, permissionMessage, recognizedPlate, ocrConfidence, result, history } =
    useCameraPlateScanner();

  return (
    <main className="min-h-screen px-4 py-4 sm:px-6">
      <section className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl gap-4 lg:grid-cols-[minmax(0,1.45fr)_24rem]">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950 shadow-panel">
          <video ref={videoRef} muted playsInline className="h-[70vh] min-h-[32rem] w-full bg-black" />
          <canvas ref={canvasRef} className="hidden" />
          <StatusOverlay result={result} recognizedPlate={recognizedPlate} confidence={ocrConfidence} />
          {scanState === 'error' && (
            <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-red-300/20 bg-red-950/80 px-4 py-3 text-sm text-red-100">
              {permissionMessage}
            </div>
          )}
          {scanState === 'requesting' && (
            <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/10 bg-slate-950/75 px-4 py-3 text-sm text-white/80">
              Requesting camera access...
            </div>
          )}
        </div>

        <aside className="flex flex-col gap-4">
          <div className="rounded-[2rem] border border-white/10 bg-black/20 p-5 shadow-panel backdrop-blur">
            <p className="text-xs uppercase tracking-[0.26em] text-accent">Gate device</p>
            <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Vehicle Access Control</h1>
            <p className="mt-3 text-sm text-white/70">
              Optimized for outdoor use on phones and tablets. The camera checks recognized Uzbekistan plates against the blocked list.
            </p>
            <div className="mt-5 flex gap-3">
              <Link to="/admin" className="rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-950">
                Open admin
              </Link>
              <div className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-white/75">
                Plate: {(result?.normalizedPlate ?? recognizedPlate) || 'Waiting'}
              </div>
            </div>
          </div>

          <RecentHistory items={history} />
        </aside>
      </section>
    </main>
  );
};
