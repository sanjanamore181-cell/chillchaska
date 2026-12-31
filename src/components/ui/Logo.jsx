import { Link } from 'react-router-dom';

export default function Logo({ tone = 'dark', className = '', onClick, label = 'ChillChaska — home' }) {
  const isLight = tone === 'light';
  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label={label}
      className={`group inline-flex items-baseline gap-1.5 ${
        isLight ? 'text-cream' : 'text-espresso'
      } ${className}`}
    >
      <span className="font-serif text-[1.7rem] leading-none tracking-[-0.01em]">ChillChaska</span>
      <span
        aria-hidden="true"
        className="mb-[3px] inline-block h-1.5 w-1.5 rounded-full bg-berry transition-transform duration-500 ease-silk group-hover:scale-150"
      />
    </Link>
  );
}
