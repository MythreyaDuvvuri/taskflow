import { X } from 'lucide-react';

export default function ClearFilterButton({ label, onClick }) {
  return (
    <button
      type="button"
      aria-label={label}
      title="Clear filter"
      onClick={onClick}
      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-600 transition hover:border-rose-300 hover:bg-rose-100"
    >
      <X size={14} strokeWidth={2.5} aria-hidden="true" />
    </button>
  );
}
