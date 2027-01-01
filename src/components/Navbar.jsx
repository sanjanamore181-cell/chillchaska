import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  LogIn,
  LogOut,
  Menu as MenuIcon,
  ReceiptText,
  UserPlus,
  X,
} from 'lucide-react';
import Logo from './ui/Logo.jsx';
import GlowButton from './ui/GlowButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getInitials } from '../lib/auth.js';
import { primaryNav } from '../lib/brand.js';

const EASE = [0.22, 1, 0.36, 1];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { user, loading, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const displayName = user?.user_metadata?.full_name?.trim() || user?.email || '';
  const initials = getInitials(displayName);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash, location.key]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const closeMenu = () => setOpen(false);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    setOpen(false);
    await signOut();
    setSigningOut(false);
    navigate('/', { replace: true });
  };

  const handleLogoClick = () => {
    setOpen(false);
    if (location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 pt-3 sm:pt-4">
      <div className="container-ed">
        <div
          className={`relative mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full border py-2 pl-4 pr-2 transition-all duration-500 ease-silk sm:pl-6 ${
            scrolled || open
              ? 'border-espresso/10 bg-cream/90 shadow-soft backdrop-blur-xl'
              : 'border-espresso/[0.06] bg-cream/45 backdrop-blur-md'
          }`}
        >
          <Logo onClick={handleLogoClick} />

          <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
            {primaryNav.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="whitespace-nowrap rounded-full px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-espresso/60 transition-colors duration-300 hover:bg-espresso/[0.06] hover:text-espresso xl:text-[11px]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {loading ? (
              <span
                aria-hidden="true"
                className="hidden h-9 w-28 animate-pulse rounded-full bg-espresso/10 sm:block"
              />
            ) : user ? (
              <>
                <GlowButton
                  to="/customize"
                  size="sm"
                  variant="berry"
                  iconRight={ArrowUpRight}
                  className="hidden sm:inline-flex"
                >
                  Build your pour
                </GlowButton>
                <Link
                  to="/orders"
                  aria-label={`My orders for ${displayName}`}
                  title="My orders"
                  className="hidden h-10 w-10 shrink-0 place-items-center rounded-full bg-espresso font-serif text-base italic text-cream transition-transform duration-300 hover:scale-105 sm:grid"
                >
                  {initials.slice(0, 1)}
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  aria-label="Sign out"
                  title="Sign out"
                  className="hidden h-10 w-10 shrink-0 place-items-center rounded-full border border-espresso/15 bg-white/40 text-espresso/60 transition hover:border-espresso/30 hover:text-espresso disabled:opacity-50 sm:grid"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden items-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-espresso/65 transition hover:text-espresso sm:inline-flex"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  Log in
                </Link>
                <GlowButton
                  to="/customize"
                  size="sm"
                  variant="berry"
                  iconRight={ArrowUpRight}
                  className="hidden sm:inline-flex"
                >
                  Build your pour
                </GlowButton>
              </>
            )}

            <button
              type="button"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((value) => !value)}
              className="grid h-10 w-10 place-items-center rounded-full border border-espresso/15 bg-white/50 text-espresso transition hover:bg-white lg:hidden"
            >
              {open ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <MenuIcon className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>

          <AnimatePresence>
            {open ? (
              <motion.div
                id="mobile-nav"
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.26, ease: EASE }}
                className="absolute inset-x-0 top-[calc(100%+0.6rem)] origin-top rounded-[1.75rem] border border-espresso/10 bg-cream/95 p-4 shadow-editorial backdrop-blur-xl lg:hidden"
              >
                <nav aria-label="Mobile" className="flex flex-col">
                  {primaryNav.map((link, index) => (
                    <motion.div
                      key={link.to}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 * index, duration: 0.28 }}
                    >
                      <Link
                        to={link.to}
                        onClick={closeMenu}
                        className="flex items-center justify-between border-b border-espresso/[0.07] px-2 py-3.5 font-serif text-2xl leading-none text-espresso transition hover:text-berry"
                      >
                        {link.label}
                        <ArrowUpRight className="h-4 w-4 text-espresso/35" aria-hidden="true" />
                      </Link>
                    </motion.div>
                  ))}
                </nav>

                {loading ? (
                  <div className="mt-4 h-12 animate-pulse rounded-full bg-espresso/10" aria-hidden="true" />
                ) : user ? (
                  <div className="mt-4 space-y-2.5">
                    <div className="flex items-center gap-3 px-1 pb-1">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-espresso font-serif text-base italic text-cream">
                        {initials.slice(0, 1)}
                      </span>
                      <p className="min-w-0 truncate text-xs text-espresso/60">{displayName}</p>
                    </div>
                    <GlowButton
                      to="/customize"
                      size="md"
                      variant="berry"
                      iconRight={ArrowUpRight}
                      className="w-full"
                      onClick={closeMenu}
                    >
                      Build your pour
                    </GlowButton>
                    <Link
                      to="/orders"
                      onClick={closeMenu}
                      className="flex items-center justify-between rounded-full px-4 py-3 text-xs font-bold uppercase tracking-[0.16em] text-espresso/70 transition hover:bg-espresso/[0.05] hover:text-espresso"
                    >
                      <span className="inline-flex items-center gap-2">
                        <ReceiptText className="h-4 w-4 text-espresso/45" aria-hidden="true" />
                        My orders
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-espresso/35" aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className="flex w-full items-center justify-center gap-2 rounded-full border border-espresso/15 px-5 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-espresso transition hover:bg-espresso hover:text-cream disabled:opacity-60"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      {signingOut ? 'Signing out…' : 'Sign out'}
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 space-y-2.5">
                    <GlowButton
                      to="/customize"
                      size="md"
                      variant="berry"
                      iconRight={ArrowUpRight}
                      className="w-full"
                      onClick={closeMenu}
                    >
                      Build your pour
                    </GlowButton>
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        to="/login"
                        onClick={closeMenu}
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-espresso/15 px-4 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-espresso transition hover:bg-espresso hover:text-cream"
                      >
                        <LogIn className="h-4 w-4" aria-hidden="true" />
                        Log in
                      </Link>
                      <Link
                        to="/signup"
                        onClick={closeMenu}
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-espresso/15 px-4 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-espresso transition hover:bg-espresso hover:text-cream"
                      >
                        <UserPlus className="h-4 w-4" aria-hidden="true" />
                        Sign up
                      </Link>
                    </div>
                  </div>
                )}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
