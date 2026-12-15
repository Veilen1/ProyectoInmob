const VARIANTS = {
  neutral: 'bg-paper-2 text-ink-soft border-line',
  terracotta: 'bg-terracotta/10 text-terracotta-dark border-terracotta/20',
  olive: 'bg-olive/12 text-olive border-olive/20',
  gold: 'bg-gold/12 text-ink border-gold/30',
  danger: 'bg-danger/10 text-danger border-danger/20',
  success: 'bg-success/10 text-success border-success/20',
};

export const Badge = ({ variant = 'neutral', className = '', children }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${
      VARIANTS[variant] || VARIANTS.neutral
    } ${className}`.trim()}
  >
    {children}
  </span>
);

export default Badge;
