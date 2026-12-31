import { Link } from 'react-router-dom';
import { ArrowUp, Mail, MapPin, Snowflake, Sparkles } from 'lucide-react';
import Logo from './ui/Logo.jsx';
import { brand } from '../lib/brand.js';

const columns = [
  {
    title: 'Explore',
    links: [
      { label: "Today's Special", to: '/#today' },
      { label: 'Explore Drinks', to: '/#explore' },
      { label: "Customer's Favourite", to: '/#favourites' },
      { label: 'Our Story', to: '/#story' },
    ],
  },
  {
    title: 'Your Pour',
    links: [
      { label: 'Build your pour', to: '/customize' },
      { label: 'My orders', to: '/orders' },
      { label: 'Sign in', to: '/login' },
      { label: 'Create account', to: '/signup' },
    ],
  },
];

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative overflow-hidden bg-espresso text-cream">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-berry/20 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-moss/50 blur-[140px]"
      />
      <div aria-hidden="true" className="noise-overlay absolute inset-0 opacity-[0.08]" />

      <div className="container-ed relative pt-16 sm:pt-20">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.6fr_0.6fr_1.05fr] lg:gap-8">
          <div>
            <Logo tone="light" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream/60">
              Cold-spun milkshakes, muddled mojitos, house-brewed cola and slow-steeped iced teas —
              layered in front of you in Virar East.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-cream/15 bg-cream/[0.06] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-cream/80">
                <Snowflake className="h-3.5 w-3.5 text-cream/70" aria-hidden="true" />
                Served at 4°C
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-cream/15 bg-cream/[0.06] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-cream/80">
                <Sparkles className="h-3.5 w-3.5 text-berry-300" aria-hidden="true" />
                {brand.hashtag}
              </span>
            </div>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.26em] text-cream/45">
                {column.title}
              </h3>
              <ul className="mt-5 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-cream/65 underline-offset-4 transition-colors duration-300 hover:text-cream hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-[0.26em] text-cream/45">
              Visit
            </h3>
            <ul className="mt-5 space-y-4 text-sm text-cream/65">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-berry-300" aria-hidden="true" />
                <address className="not-italic leading-relaxed">{brand.address}</address>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-berry-300" aria-hidden="true" />
                <a
                  href={`mailto:${brand.email}`}
                  className="break-all leading-relaxed text-cream/65 underline-offset-4 transition hover:text-cream hover:underline"
                >
                  {brand.email}
                </a>
              </li>
              <li>
                <span className="inline-flex items-center gap-2 rounded-full border border-berry-300/30 bg-berry/20 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-berry-200">
                  {brand.hashtag}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 select-none overflow-hidden sm:mt-16" aria-hidden="true">
          <p className="mask-fade-b bg-gradient-to-b from-cream/[0.16] via-cream/[0.05] to-transparent bg-clip-text text-center font-serif text-[clamp(4.2rem,17.5vw,15.5rem)] leading-[0.8] tracking-[-0.03em] text-transparent">
            ChillChaska
          </p>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-cream/10 py-7 text-[11px] font-medium uppercase tracking-[0.16em] text-cream/45 sm:flex-row">
          <p>© 2026 ChillChaska · Virar East</p>
          <p className="hidden font-serif text-lg normal-case italic tracking-normal text-cream/65 sm:block">
            More than a drink.
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex items-center gap-1.5 font-bold uppercase tracking-[0.2em] text-cream/60 transition-colors hover:text-cream"
          >
            Back to top
            <ArrowUp
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </footer>
  );
}
