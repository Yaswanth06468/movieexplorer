import { AlertCircle, RotateCcw } from 'lucide-react';

export default function ErrorMessage({
  title = 'Unable to load films',
  message = 'Something went wrong while connecting to TMDB.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#16181D] p-6 sm:flex-row sm:items-center sm:p-7"
    >
      <div className="flex items-start gap-3.5">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#202127] text-[#D4D8DF]">
          <AlertCircle className="h-4 w-4" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-medium text-[#F5F6F8] sm:text-base">{title}</h3>
          <p className="text-xs leading-relaxed text-[#8D94A1] sm:text-sm">{message}</p>
        </div>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-white/[0.14] bg-[#202127] px-4 py-2 text-xs font-medium tracking-wide text-[#F5F6F8] transition-colors duration-200 hover:border-white/35 hover:bg-white/[0.08]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Try Again
        </button>
      )}
    </div>
  );
}
