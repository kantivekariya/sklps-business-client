import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

interface PhotoGalleryProps {
  photos: string[];
  title: string;
}

/**
 * Business photos: a large featured image with arrows and a counter, a
 * thumbnail strip below, and a full-screen viewer on click. Same idea as the
 * swipeable gallery in the mobile app.
 */
export function PhotoGallery({ photos, title }: PhotoGalleryProps) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [broken, setBroken] = useState<Set<string>>(new Set());

  const shown = photos.filter((p) => !broken.has(p));
  const count = shown.length;
  const index = Math.min(active, Math.max(count - 1, 0));

  const go = useCallback((delta: number) => setActive((i) => (i + delta + count) % count), [count]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, go]);

  if (count === 0) return null;

  const markBroken = (url: string) => setBroken((s) => new Set(s).add(url));

  return (
    <section className="rounded-xl border border-border bg-white p-6 sm:p-8">
      <h2 className="mb-5 flex items-center gap-2.5 text-lg font-semibold text-foreground">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-primary">
          <Images className="h-4 w-4" />
        </span>
        Photos
        <span className="text-sm font-normal text-muted-foreground">({count})</span>
      </h2>

      <div className="group relative overflow-hidden rounded-xl bg-wash">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="block aspect-[16/10] w-full cursor-zoom-in"
          aria-label="View photo full screen"
        >
          <img
            src={shown[index]}
            alt={`${title} (${index + 1} of ${count})`}
            className="h-full w-full object-cover"
            onError={() => markBroken(shown[index])}
          />
        </button>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white transition-colors hover:bg-black/75"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white transition-colors hover:bg-black/75"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-md bg-black/55 px-2 py-0.5 text-xs font-semibold text-white">
              {index + 1} / {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {shown.map((url, i) => (
            <button
              key={url}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index}
              className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-colors sm:h-[72px] sm:w-28 ${
                i === index ? "border-primary" : "border-transparent hover:border-border"
              }`}
            >
              <img src={url} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} photos`}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
          <span className="absolute left-4 top-5 text-sm font-medium text-white/80">
            {index + 1} / {count}
          </span>
          {count > 1 && (
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous photo"
              className="absolute left-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-6"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}
          <img
            src={shown[index]}
            alt={`${title} (${index + 1} of ${count})`}
            className="max-h-[88vh] max-w-[90vw] object-contain"
          />
          {count > 1 && (
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next photo"
              className="absolute right-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-6"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
