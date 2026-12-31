import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const MotionLink = motion.create(Link);

const base =
  'group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-sans text-[11px] font-bold uppercase tracking-[0.18em] transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-55';

const variants = {
  primary: 'bg-espresso text-cream shadow-pill-dark hover:bg-moss',
  berry: 'bg-berry text-cream shadow-pill-berry hover:bg-berry-700',
  secondary:
    'border border-espresso/20 bg-transparent text-espresso hover:border-espresso hover:bg-espresso hover:text-cream',
  light: 'bg-cream text-espresso hover:bg-white',
  outlineLight:
    'border border-cream/30 bg-transparent text-cream hover:border-cream hover:bg-cream hover:text-espresso',
  ghost: 'text-espresso/75 hover:text-espresso',
};

const sizes = {
  sm: 'px-4 py-2.5 text-[10px]',
  md: 'px-6 py-3.5',
  lg: 'px-8 py-4 text-xs',
};

export default function GlowButton({
  href,
  to,
  children,
  icon: Icon,
  iconRight: IconRight,
  variant = 'primary',
  size = 'md',
  className = '',
  ...rest
}) {
  const classes = `${base} ${variants[variant] ?? variants.primary} ${sizes[size] ?? sizes.md} ${className}`;
  const MotionTag = to ? MotionLink : href ? motion.a : motion.button;
  const targetProps = to ? { to } : href ? { href } : { type: 'button' };

  return (
    <MotionTag
      {...targetProps}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className={classes}
      {...rest}
    >
      {Icon ? <Icon className="relative h-4 w-4" strokeWidth={2.2} aria-hidden="true" /> : null}
      <span className="relative">{children}</span>
      {IconRight ? (
        <IconRight
          className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
          strokeWidth={2.2}
          aria-hidden="true"
        />
      ) : null}
    </MotionTag>
  );
}
