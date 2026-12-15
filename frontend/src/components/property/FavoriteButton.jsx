import { Icons } from '../ui/Icons.jsx';
import { useFavorites } from '../../context/FavoritesContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export const FavoriteButton = ({
  property,
  className = '',
  showLabel = false,
  size = 'md',
}) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { toast } = useToast();
  const active = isFavorite(property._id);
  const label = active
    ? `Quitar “${property.title}” de favoritos`
    : `Guardar “${property.title}” en favoritos`;

  const handleClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const added = toggleFavorite(property._id);
    toast(
      added ? `Guardamos “${property.title}” en favoritos.` : `Quitamos “${property.title}” de tus favoritos.`,
      { variant: added ? 'success' : 'info' }
    );
  };

  if (showLabel) {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={active}
        className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
          active
            ? 'border-terracotta/30 bg-terracotta/10 text-terracotta-dark'
            : 'border-ink/20 bg-surface text-ink hover:bg-paper-2'
        } ${className}`.trim()}
      >
        <Icons.Heart filled={active} className={`h-5 w-5 ${active ? 'text-terracotta' : ''}`} />
        {active ? 'Guardado en favoritos' : 'Guardar en favoritos'}
      </button>
    );
  }

  const sizes = {
    sm: 'h-10 w-10',
    md: 'h-11 w-11',
    lg: 'h-12 w-12',
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center rounded-full border border-white/70 bg-surface/95 text-ink shadow-[0_4px_14px_rgb(28_25_23_/_0.14)] backdrop-blur transition hover:scale-105 hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta ${
        sizes[size] || sizes.md
      } ${className}`.trim()}
    >
      <Icons.Heart filled={active} className={`h-5 w-5 ${active ? 'text-terracotta' : ''}`} />
    </button>
  );
};

export default FavoriteButton;
