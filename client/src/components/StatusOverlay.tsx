import clsx from 'clsx';
import type { PlateCheckResult } from '@/types';

export const StatusOverlay = ({
  result,
  recognizedPlate,
  confidence
}: {
  result: PlateCheckResult | null;
  recognizedPlate: string;
  confidence: number;
}) => {
  const isAllowed = result?.status === 'allowed';
  const isBlocked = result?.status === 'blocked';

  return (
    <div
      className={clsx(
        'absolute inset-0 flex flex-col justify-between p-5 transition-colors duration-300 sm:p-8',
        isAllowed && 'bg-granted/80',
        isBlocked && 'bg-denied/85',
        !isAllowed && !isBlocked && 'bg-slate-950/45'
      )}
    >
      <div className="flex items-center justify-between rounded-full bg-black/20 px-4 py-2 text-xs uppercase tracking-[0.24em] text-white/80">
        <span>Live vehicle check</span>
        <span>{confidence ? `${Math.round(confidence)}% OCR confidence` : 'Scanning'}</span>
      </div>

      <div className="space-y-4">
        <p className="font-display text-4xl font-bold tracking-tight sm:text-6xl">
          {isAllowed ? 'ACCESS GRANTED' : isBlocked ? 'ACCESS DENIED' : 'READY TO SCAN'}
        </p>
        <p className="max-w-xl text-base text-white/90 sm:text-xl">
          {isAllowed && 'Vehicle is allowed to enter'}
          {isBlocked && 'Vehicle is blocked from entry'}
          {!isAllowed &&
            !isBlocked &&
            'Point the camera at the license plate. The system checks the blocked list automatically.'}
        </p>
        <div className="inline-flex rounded-2xl border border-white/20 bg-black/25 px-4 py-3 text-left shadow-panel">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/70">Recognized plate</p>
            <p className="font-display text-2xl font-semibold sm:text-4xl">
              {(result?.normalizedPlate ?? recognizedPlate) || '---- ----'}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/15 bg-black/20 px-4 py-3 text-sm text-white/80">
        Use `/admin` to manage blocked vehicles.
      </div>
    </div>
  );
};
