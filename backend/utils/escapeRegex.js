/**
 * Escapa caracteres especiales de regex para evitar ReDoS o inyección de patrones
 * en búsquedas construidas con input del usuario.
 */
export const escapeRegex = (value) => String(value ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default escapeRegex;
