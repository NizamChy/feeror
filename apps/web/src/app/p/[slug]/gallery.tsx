"use client";

import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useOverlay } from "@/lib/use-overlay";

type Img = { url: string; alt: string | null };

/** Swipe left/right on touch screens; returns handlers for the swiped element. */
function useSwipe(onPrev: () => void, onNext: () => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart: (e: React.TouchEvent) => {
      const t = e.touches[0]!;
      start.current = { x: t.clientX, y: t.clientY };
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (!start.current) return;
      const t = e.changedTouches[0]!;
      const dx = t.clientX - start.current.x;
      const dy = t.clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) (dx > 0 ? onPrev : onNext)();
    },
  };
}

/**
 * Product gallery: thumbnails (a column on desktop, a row on mobile) beside the main photo.
 * Hovering the photo reveals a zoom button and previous/next arrows (always shown on touch
 * screens, which can also swipe); clicking it opens a full-screen viewer.
 */
export function Gallery({
  images,
  title,
  index,
  onIndex,
  badge,
}: {
  images: Img[];
  title: string;
  index: number;
  onIndex: (i: number) => void;
  badge?: React.ReactNode;
}) {
  const [viewer, setViewer] = useState(false);
  const count = images.length;
  const i = Math.min(index, Math.max(count - 1, 0));
  const shown = images[i];
  const prev = useCallback(() => onIndex((i - 1 + count) % count), [i, count, onIndex]);
  const next = useCallback(() => onIndex((i + 1) % count), [i, count, onIndex]);
  const swipe = useSwipe(prev, next);
  const closeViewer = useCallback(() => setViewer(false), []);

  const arrow =
    "grid h-10 w-10 place-items-center rounded-full bg-ink/85 text-surface shadow-lg transition hover:bg-ink";
  const reveal =
    "opacity-0 transition-opacity duration-300 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100";

  return (
    <div className="flex flex-col-reverse gap-3 lg:grid lg:grid-cols-[76px_1fr] lg:gap-5">
      {count > 1 && (
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto p-0.5 lg:max-h-[min(80vh,720px)] lg:flex-col lg:overflow-y-auto">
          {images.map((img, n) => (
            <button
              key={img.url}
              type="button"
              onClick={() => onIndex(n)}
              aria-label={`Show image ${n + 1} of ${count}`}
              aria-current={n === i}
              className={`relative aspect-[4/5] w-[68px] shrink-0 overflow-hidden bg-mist transition lg:w-full ${
                n === i ? "outline-1 outline-offset-2 outline-ink" : "opacity-75 hover:opacity-100"
              }`}
            >
              <Image src={img.url} alt="" fill sizes="76px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      <div className="group relative aspect-[4/5] overflow-hidden bg-[radial-gradient(70%_60%_at_50%_45%,#ffffff_0%,#ecebe7_100%)]">
        {shown && (
          <button
            type="button"
            onClick={() => setViewer(true)}
            aria-label="Open full-screen image viewer"
            className="absolute inset-0 cursor-zoom-in"
            {...swipe}
          >
            <Image
              key={shown.url}
              src={shown.url}
              alt={shown.alt ?? title}
              fill
              priority
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="animate-fade-in object-cover"
            />
          </button>
        )}
        {badge}
        <button
          type="button"
          onClick={() => setViewer(true)}
          aria-label="Zoom image"
          className={`absolute top-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-surface text-ink shadow-md ${reveal}`}
        >
          <ZoomIn size={20} strokeWidth={1.75} />
        </button>
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className={`absolute top-1/2 left-4 -translate-y-1/2 ${arrow} ${reveal}`}
            >
              <ChevronLeft size={20} strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className={`absolute top-1/2 right-4 -translate-y-1/2 ${arrow} ${reveal}`}
            >
              <ChevronRight size={20} strokeWidth={2} />
            </button>
            <span className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-surface/85 px-2.5 py-0.5 text-xs tabular-nums lg:hidden">
              {i + 1} / {count}
            </span>
          </>
        )}
      </div>

      {viewer && shown && (
        <Viewer
          images={images}
          title={title}
          index={i}
          onPrev={prev}
          onNext={next}
          onClose={closeViewer}
        />
      )}
    </div>
  );
}

function Viewer({
  images,
  title,
  index,
  onPrev,
  onNext,
  onClose,
}: {
  images: Img[];
  title: string;
  index: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}) {
  const shown = images[index]!;
  const many = images.length > 1;
  // Zoom belongs to one image: moving to another shows it whole again.
  const [zoomState, setZoom] = useState<{ x: number; y: number; i: number } | null>(null);
  const zoom = zoomState?.i === index ? zoomState : null;
  const closeRef = useRef<HTMLButtonElement>(null);
  const swipe = useSwipe(onPrev, onNext);
  useOverlay(true, onClose);

  useEffect(() => closeRef.current?.focus(), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onPrev, onNext]);

  const at = (e: React.MouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
      i: index,
    };
  };
  const round =
    "grid h-12 w-12 place-items-center rounded-full bg-surface text-ink shadow-lg ring-1 ring-line transition hover:ring-ink";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title}, image ${index + 1} of ${images.length}`}
      className="fixed inset-0 z-[70] animate-fade-in bg-surface text-ink"
    >
      {/* Click to zoom in at that point; move to pan; click again to zoom out. */}
      <button
        type="button"
        aria-label={zoom ? "Zoom out" : "Zoom in"}
        onClick={(e) => setZoom(zoom ? null : at(e))}
        onMouseMove={(e) => zoom && setZoom(at(e))}
        className={`absolute inset-0 overflow-hidden ${zoom ? "cursor-zoom-out" : "cursor-zoom-in"}`}
        {...swipe}
      >
        <Image
          key={shown.url}
          src={shown.url}
          alt={shown.alt ?? title}
          fill
          sizes="100vw"
          quality={90}
          className="animate-fade-in object-contain transition-transform duration-300 ease-out"
          style={{
            transform: zoom ? "scale(2.2)" : undefined,
            transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : undefined,
          }}
        />
      </button>
      <p className="absolute top-5 left-5 text-sm text-stone tabular-nums">
        {index + 1} / {images.length}
      </p>
      {many && (
        <button
          type="button"
          onClick={onPrev}
          aria-label="Previous image"
          className={`absolute top-1/2 left-4 -translate-y-1/2 sm:left-6 ${round}`}
        >
          <ArrowLeft size={20} strokeWidth={1.75} />
        </button>
      )}
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close viewer"
        className={`absolute bottom-6 left-1/2 -translate-x-1/2 ${round}`}
      >
        <X size={20} strokeWidth={1.75} />
      </button>
      {many && (
        <button
          type="button"
          onClick={onNext}
          aria-label="Next image"
          className={`absolute top-1/2 right-4 -translate-y-1/2 sm:right-6 ${round}`}
        >
          <ArrowRight size={20} strokeWidth={1.75} />
        </button>
      )}
    </div>,
    document.body,
  );
}
