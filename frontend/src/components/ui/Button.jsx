const BASE =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-[0.02em] transition duration-200 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta';

const VARIANTS = {
  primary:
    'bg-terracotta text-white hover:bg-terracotta-dark active:bg-terracotta-dark shadow-[0_6px_18px_rgb(180_71_42_/_0.18)]',
  secondary: 'border border-ink/20 bg-surface text-ink hover:bg-paper-2',
  ghost: 'text-ink hover:bg-paper-2',
  danger: 'border border-danger/30 bg-surface text-danger hover:bg-danger/10',
  olive: 'bg-olive text-white hover:bg-olive/90',
};

const SIZES = {
  sm: 'min-h-9 px-3.5 py-1.5 text-xs',
  md: 'min-h-11 px-5 py-2.5 text-sm',
  lg: 'min-h-12 px-6 py-3 text-base',
  icon: 'h-11 w-11 p-0',
};

export const buttonClasses = (variant = 'primary', size = 'md', extra = '') =>
  `${BASE} ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${extra}`.trim();

export const Button = ({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}) => (
  <button type={type} className={buttonClasses(variant, size, className)} {...props}>
    {children}
  </button>
);

export default Button;
