import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '../ui/Button.jsx';
import { Icons } from '../ui/Icons.jsx';
import { InlineNotice, Spinner } from '../ui/Feedback.jsx';
import { buildImageSrc } from '../../lib/format.js';
import { getErrorMessage } from '../../lib/apiError.js';
import {
  DEFAULT_MAX_UPLOAD_BYTES,
  uploadService,
  validateImageFile,
} from '../../services/uploadService.js';

const isHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

export const ImageUploader = ({ images = [], onChange, error }) => {
  const inputId = useId();
  const fileInputRef = useRef(null);
  const [status, setStatus] = useState({
    loading: true,
    configured: false,
    maxBytes: DEFAULT_MAX_UPLOAD_BYTES,
  });
  const [urlValue, setUrlValue] = useState('');
  const [urlError, setUrlError] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    let active = true;
    uploadService
      .getStatus()
      .then((data) => {
        if (!active) return;
        setStatus({
          loading: false,
          configured: Boolean(data.configured),
          maxBytes: data.maxBytes || DEFAULT_MAX_UPLOAD_BYTES,
        });
      })
      .catch(() => {
        if (active) setStatus((prev) => ({ ...prev, loading: false, configured: false }));
      });
    return () => {
      active = false;
    };
  }, []);

  const addUrl = () => {
    setUrlError('');
    const value = urlValue.trim();
    if (!value) {
      setUrlError('Pegá una URL de imagen para agregarla.');
      return;
    }
    if (!isHttpUrl(value)) {
      setUrlError('Ingresá una URL válida que empiece con http:// o https://.');
      return;
    }
    if (images.length >= 10) {
      setUrlError('Podés agregar hasta 10 imágenes.');
      return;
    }
    if (images.includes(value)) {
      setUrlError('Esa imagen ya está agregada.');
      return;
    }
    onChange([...images, value]);
    setUrlValue('');
  };

  const handleFiles = async (fileList) => {
    setUploadError('');
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    const remaining = 10 - images.length;
    if (remaining <= 0) {
      setUploadError('Podés agregar hasta 10 imágenes. Quitá alguna para sumar otra.');
      return;
    }

    const accepted = [];
    const errors = [];
    for (const file of files.slice(0, remaining)) {
      const validationError = validateImageFile(file, { maxBytes: status.maxBytes });
      if (validationError) errors.push(validationError);
      else accepted.push(file);
    }
    if (files.length > remaining) errors.push('Solo se agregaron las primeras imágenes hasta completar 10.');

    if (accepted.length === 0) {
      setUploadError(errors.join(' '));
      return;
    }

    setUploading(true);
    const next = [...images];
    for (const file of accepted) {
      try {
        const url = await uploadService.uploadImage(file);
        next.push(url);
        onChange([...next]);
      } catch (error) {
        errors.push(getErrorMessage(error, `No pudimos subir “${file.name}”.`));
      }
    }
    setUploading(false);
    if (errors.length > 0) setUploadError(errors.join(' '));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const moveImage = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const removeImage = (index) => {
    onChange(images.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl text-ink">Fotos de la propiedad</h2>
        <p className="mt-1 text-sm text-ink-soft">
          La primera foto es la portada. Fotos horizontales, luminosas y sin texto funcionan mejor.
          Podés subir hasta 10 imágenes.
        </p>
      </div>

      {status.loading ? (
        <div className="skeleton h-24 w-full rounded-2xl" />
      ) : status.configured ? (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragActive(false);
            handleFiles(event.dataTransfer.files);
          }}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition ${
            dragActive ? 'border-terracotta bg-terracotta/5' : 'border-line bg-paper/50'
          }`}
        >
          <Icons.Upload className="h-8 w-8 text-terracotta" />
          <p className="mt-3 text-sm font-semibold text-ink">
            {uploading ? 'Subiendo imágenes…' : 'Arrastrá tus fotos acá o elegilas desde tu equipo'}
          </p>
          <p className="mt-1 text-xs text-ink-soft">
            JPG, PNG o WebP · hasta {Math.round(status.maxBytes / (1024 * 1024))} MB cada una
          </p>
          <input
            ref={fileInputRef}
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            disabled={uploading || images.length >= 10}
            onChange={(event) => handleFiles(event.target.files)}
          />
          <label
            htmlFor={inputId}
            aria-disabled={uploading || images.length >= 10}
            className={`mt-4 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-ink/20 bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-paper-2 ${
              uploading || images.length >= 10 ? 'pointer-events-none opacity-60' : ''
            }`}
          >
            {uploading ? <Spinner className="h-4 w-4 text-terracotta" label="Subiendo" /> : <Icons.Image className="h-4 w-4" />}
            {uploading ? 'Subiendo…' : 'Elegir fotos'}
          </label>
        </div>
      ) : (
        <InlineNotice tone="info">
          La subida directa a Cloudinary no está disponible en este entorno. Podés agregar
          imágenes pegando su URL pública (por ejemplo, de Cloudinary, Unsplash o tu sitio).
        </InlineNotice>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label
            htmlFor="property-images-url"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft"
          >
            Agregar imagen por URL
          </label>
          <input
            id="property-images-url"
            type="url"
            value={urlValue}
            onChange={(event) => setUrlValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                addUrl();
              }
            }}
            placeholder="https://images.unsplash.com/..."
            className="w-full rounded-[10px] border border-line bg-surface px-3.5 py-3 text-base text-ink placeholder:text-ink-soft/60 focus:border-terracotta focus:outline-none focus:ring-4 focus:ring-terracotta/15"
          />
        </div>
        <Button variant="secondary" onClick={addUrl} disabled={uploading}>
          <Icons.Plus className="h-4 w-4" />
          Agregar URL
        </Button>
      </div>

      {urlError ? (
        <p role="alert" className="text-sm font-medium text-danger">
          {urlError}
        </p>
      ) : null}
      {uploadError ? (
        <p role="alert" className="text-sm font-medium text-danger">
          {uploadError}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}

      {images.length > 0 ? (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {images.map((url, index) => (
            <li
              key={`${url}-${index}`}
              className="group relative overflow-hidden rounded-xl border border-line bg-paper-2"
            >
              <div className="aspect-[4/3]">
                <img
                  src={buildImageSrc(url, 500)}
                  alt={`Foto ${index + 1} de la propiedad`}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              {index === 0 ? (
                <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-paper">
                  Portada
                </span>
              ) : null}
              <div className="flex items-center justify-between gap-1 bg-surface/95 px-2 py-2">
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => moveImage(index, -1)}
                    disabled={index === 0}
                    aria-label={`Mover foto ${index + 1} a la izquierda`}
                    className="rounded-full p-1.5 text-ink-soft transition hover:bg-paper-2 hover:text-ink disabled:opacity-30"
                  >
                    <Icons.ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveImage(index, 1)}
                    disabled={index === images.length - 1}
                    aria-label={`Mover foto ${index + 1} a la derecha`}
                    className="rounded-full p-1.5 text-ink-soft transition hover:bg-paper-2 hover:text-ink disabled:opacity-30"
                  >
                    <Icons.ChevronRight className="h-4 w-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  aria-label={`Quitar foto ${index + 1}`}
                  className="rounded-full p-1.5 text-danger transition hover:bg-danger/10"
                >
                  <Icons.Trash className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-paper/40 px-6 py-8 text-center text-sm text-ink-soft">
          <Icons.Image className="mb-2 h-6 w-6" />
          Todavía no agregaste fotos. Podés publicar sin imágenes, aunque suman muchísimo.
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
