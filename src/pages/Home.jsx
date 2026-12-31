import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowRight, Sparkles } from 'lucide-react';
import Reveal from '../components/ui/Reveal.jsx';
import GlowButton from '../components/ui/GlowButton.jsx';
import SceneFallback from '../components/SceneFallback.jsx';
import ExploreDrinks from '../components/ExploreDrinks.jsx';

const DrinkScene = lazy(() => import('../three/DrinkScene.jsx'));

const drinkCategories = [
  { id: 'milkshake', label: 'Milkshakes', tagline: 'Thick, cold-spun, dessert-grade.' },
  { id: 'mojito', label: 'Mojitos', tagline: 'Fizzy, muddled, 0% ABV.' },
  { id: 'cola', label: 'Cold Drinks', tagline: 'House-brewed, spiced, bold.' },
  { id: 'iced-tea', label: 'Iced Teas', tagline: 'Cold-brewed, bright, smooth.' },
  { id: 'coffee', label: 'Coffees', tagline: 'Rich, velvety, ice-cold.' },
];

export default function Home() {
  const [scrollY, setScrollY] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        rafRef.current = requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <>
      {/* Cinematic Dark Luxury Hero Section */}
      <section
        id="hero"
        className="relative isolate min-h-screen overflow-hidden bg-[#07070A]"
        aria-label="Hero section"
      >
        {/* Full-screen 3D Canvas - Deep Obsidian Background with Vignette */}
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <Suspense fallback={<SceneFallback fullScreen />}>
            <DrinkScene variant="hero" className="absolute inset-0" scrollY={scrollY} />
          </Suspense>

          {/* Deep obsidian vignette overlay */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(7,7,10,0.18) 28%, rgba(7,7,10,0.92) 100%)',
            }}
          />

          {/* Subtle noise texture */}
          <div className="noise-overlay absolute inset-0 opacity-[0.08]" />
        </div>

        {/* Editorial Overlay Content */}
        <div className="relative z-10 flex min-h-screen flex-col justify-between px-6 pb-10 pt-28 sm:px-12 sm:pt-32 lg:px-16">
          {/* Center: Hero Copy */}
          <div className="mx-auto flex max-w-4xl flex-1 flex-col items-center justify-center text-center">
            <Reveal className="w-full">
              <span className="eyebrow eyebrow-line mb-6 block text-cream/70">
                ARTISAN COLD BAR · VIRAR EAST
              </span>

              <h1 className="mb-6 select-none font-serif text-[clamp(3.6rem,11vw,9.5rem)] leading-[0.88] tracking-[-0.04em] text-cream">
                <span className="block">Slow-spun</span>
                <span className="block italic text-berry-300">&amp; Ice-Cold.</span>
              </h1>

              <p className="mx-auto mb-10 max-w-2xl text-base leading-relaxed text-cream/75 sm:text-xl">
                Real ingredients, warm people, zero shortcuts. Hand-layered in front of you — glass chosen, flavour dropped, ice clinked, perfection poured.
              </p>

              <div className="mb-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <GlowButton to="/customize" variant="berry" size="lg" iconRight={ArrowRight}>
                  Build Your Pour
                </GlowButton>
                <GlowButton href="#explore" variant="outlineLight" size="lg" icon={ArrowDownRight}>
                  Explore Menu
                </GlowButton>
              </div>

              {/* Bottom Quick Bar - Category Pills */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {drinkCategories.map((category, index) => (
                  <Reveal key={category.id} delay={0.08 * index}>
                    <Link
                      to={`/customize?category=${category.id}`}
                      className="group inline-flex items-center gap-2.5 rounded-full border border-cream/20 bg-cream/5 px-4 py-2 text-xs font-medium text-cream/80 backdrop-blur-md transition hover:border-cream/40 hover:bg-cream/10"
                    >
                      <span className="font-bold text-berry-300">{index + 1}</span>
                      <span>{category.label}</span>
                      <Sparkles className="h-3 w-3 opacity-0 transition group-hover:opacity-70" />
                    </Link>
                  </Reveal>
                ))}
              </div>
            </Reveal>
          </div>

          {/* Bottom: Scroll Indicator */}
          <div className="mt-8">
            <Reveal delay={0.3}>
              <div className="flex flex-col items-center gap-2 text-cream/55">
                <span className="text-[10px] font-bold uppercase tracking-[0.25em]">Scroll for more</span>
                <ArrowDownRight className="h-4 w-4 animate-bounce" />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Explore Drinks Section */}
      <ExploreDrinks />
    </>
  );
}