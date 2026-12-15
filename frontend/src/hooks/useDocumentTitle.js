import { useEffect } from 'react';

const BASE_TITLE = 'Atelier Inmobiliario — Tu próxima dirección empieza acá';

export const useDocumentTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} · Atelier Inmobiliario` : BASE_TITLE;
  }, [title]);
};

export default useDocumentTitle;
