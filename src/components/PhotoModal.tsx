import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";

export function PhotoModal({
  photos,
  ticketId,
  initialIndex = 0,
  onClose,
}: {
  photos: string[];
  ticketId: string;
  initialIndex?: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(initialIndex);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (photos.length > 1 && e.key === "ArrowLeft") {
        setIndex((prev) => (prev - 1 + photos.length) % photos.length);
      }
      if (photos.length > 1 && e.key === "ArrowRight") {
        setIndex((prev) => (prev + 1) % photos.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [photos.length, onClose]);

  if (photos.length === 0) return null;

  const activePhoto = photos[index] ?? photos[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Full-size photo lightbox for ${ticketId}`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-bold text-teal-300">
              {ticketId}
            </span>
            <span className="text-xs text-slate-300">
              Citizen Photo Evidence ({index + 1} of {photos.length})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
            aria-label="Close photo preview"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative flex flex-1 min-h-[340px] items-center justify-center bg-slate-950 p-4">
          <img
            src={activePhoto}
            alt={`${ticketId} evidence ${index + 1}`}
            className="max-h-[70vh] max-w-full rounded-lg object-contain"
          />

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setIndex((prev) => (prev - 1 + photos.length) % photos.length)
                }
                className="absolute left-3 rounded-full bg-slate-900/85 p-2.5 text-white shadow-lg transition hover:bg-slate-800"
                aria-label="Previous photo"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev + 1) % photos.length)}
                className="absolute right-3 rounded-full bg-slate-900/85 p-2.5 text-white shadow-lg transition hover:bg-slate-800"
                aria-label="Next photo"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {photos.length > 1 && (
          <div className="flex items-center justify-center gap-2 border-t border-slate-800 bg-slate-900 px-4 py-3">
            {photos.map((photoUrl, idx) => (
              <button
                key={`${ticketId}-thumb-${idx}`}
                type="button"
                onClick={() => setIndex(idx)}
                className={`overflow-hidden rounded-lg border-2 transition ${
                  idx === index
                    ? "border-teal-400"
                    : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <img
                  src={photoUrl}
                  alt={`Thumbnail ${idx + 1}`}
                  className="h-14 w-14 object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
