import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { FAVORITES_KEY } from '../lib/constants.js';

const FavoritesContext = createContext(null);

const readFavorites = () => {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(new Set(parsed.filter((item) => typeof item === 'string')));
  } catch {
    return [];
  }
};

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState(readFavorites);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // almacenamiento no disponible
    }
  }, [favorites]);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === FAVORITES_KEY) setFavorites(readFavorites());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const isFavorite = useCallback((id) => favorites.includes(String(id)), [favorites]);

  const toggleFavorite = useCallback(
    (id) => {
      const sid = String(id);
      const exists = favorites.includes(sid);
      setFavorites((current) =>
        current.includes(sid) ? current.filter((item) => item !== sid) : [...current, sid]
      );
      return !exists;
    },
    [favorites]
  );

  const removeFavorite = useCallback((id) => {
    setFavorites((current) => current.filter((item) => item !== String(id)));
  }, []);

  const clearFavorites = useCallback(() => setFavorites([]), []);

  const value = useMemo(
    () => ({
      favorites,
      count: favorites.length,
      isFavorite,
      toggleFavorite,
      removeFavorite,
      clearFavorites,
    }),
    [favorites, isFavorite, toggleFavorite, removeFavorite, clearFavorites]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
};

export const useFavorites = () => {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites debe usarse dentro de FavoritesProvider');
  return ctx;
};

export default FavoritesContext;
