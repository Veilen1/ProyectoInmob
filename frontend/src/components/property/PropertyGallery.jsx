import { useEffect, useState } from 'react';
import { Dialog } from '../ui/Dialog.jsx';
import { Icons } from '../ui/Icons.jsx';
import { PropertyImage } from './PropertyImage.jsx';
import { buildImageSrc } from '../../lib/format.js';

export const PropertyGallery = ({ images = [], title }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const total = images.length;

  useEffect(() => {
    setActiveIndex(0);
  }, [images]);

  useEffect(() => {
    if (!lightboxOpen || total <= 1) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'ArrowRight') {
        setActiveIndex((current) => (current + 1) % total);
      } else if (event.key === 'ArrowLeft') {
        setActiveIndex((current) => (current - 1 + total) % total);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, total]);

  if (total === 0) {
    return (
      <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-paper-2">
        <PropertyImage src="" alt={`${title} sin fotos disponibles`} />
      </div>
    );
  }

  const goPrev = () => setActiveIndex((current) => (current - 1 + total) % total);
  const goNext = () => setActiveIndex((current) => (current + 1) % total);

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-paper-2">
        <PropertyImage
          src={images[activeIndex]}
          alt={`${title} — foto ${activeIndex + 1} de ${total}`}
          width={1400}
          eager
          sizes="(min-width: 1024px) 760px, 100vw"
        />
        <div className="absolute left-3 top-3 rounded-full bg-ink/75 px-3 py-1 text-xs font-medium text-paper backdrop-blur">
          {activeIndex + 1} / {total}
        </div>
        {total > 1 ? (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Foto anterior"
              className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-surface/90 text-ink shadow transition hover:bg-surface"
            >
              <Icons.ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Foto siguiente"
              className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-surface/90 text-ink shadow transition hover:bg-surface"
            >
              <Icons.ChevronRight className="h-5 w-5" />
            </button>
          </>
        ) : null}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="absolute bottom-3 right-3 inline-flex min-h-10 items-center gap-2 rounded-full border border-white/60 bg-surface/95 px-4 py-2 text-xs font-semibold text-ink shadow transition hover:bg-surface"
        >
          <Icons.Image className="h-4 w-4" />
          Ver todas las fotos ({total})
        </button>
      </div>

      {total > 1 ? (
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Ver foto ${index + 1}`}
              aria-current={index === activeIndex ? 'true' : undefined}
              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                index === activeIndex
                  ? 'border-terracotta'
                  : 'border-transparent opacity-75 hover:opacity-100'
              }`}
            >
              <img
                src={buildImageSrc(image, 240)}
                alt=""
                className="h-full w-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </button>
          ))}
        </div>
      ) : null}

      <Dialog
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={`${title} — Foto ${activeIndex + 1} de ${total}`}
        size="xl"
      >
        <div className="relative flex flex-col items-center gap-4">
          <div className="flex max-h-[68vh] w-full items-center justify-center overflow-hidden rounded-xl bg-paper-2">
            <img
              src={buildImageSrc(images[activeIndex], 1800)}
              alt={`${title} — foto ${activeIndex + 1} de ${total}`}
              className="max-h-[68vh] w-auto max-w-full object-contain"
            />
          </div>
          {total > 1 ? (
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={goPrev}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink hover:bg-paper-2"
                aria-label="Foto anterior"
              >
                <Icons.ChevronLeft className="h-5 w-5" />
              </button>
              <span className="tabular text-sm text-ink-soft">
                {activeIndex + 1} / {total}
              </span>
              <button
                type="button"
                onClick={goNext}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink hover:bg-paper-2"
                aria-label="Foto siguiente"
              >
                <Icons.ChevronRight className="h-5 w-5" />
              </button>
            </div>
          ) : null}
        </div>
      </Dialog>
    </div>
  );
};

export default PropertyGallery;
