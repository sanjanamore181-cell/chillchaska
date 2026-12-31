import { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import Reveal from './ui/Reveal.jsx';
import GlowButton from './ui/GlowButton.jsx';
import SceneFallback from './SceneFallback.jsx';
import ExplodedLabels from './ExplodedLabels.jsx';

const DrinkScene = lazy(() => import('../three/DrinkScene.jsx'));

const stats = [
  { label: 'Glass shapes', value: '04' },
  { label: 'Real flavours', value: '08' },
  { label: 'Shortcuts', value: 'Zero' },
];

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-cream text-espresso">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-32 -top-24 h-[34rem] w-[34rem] rounded-full bg-berry-100/70 blur-[120px]" />
        <div className="absolute -right-24 top-1/4 h-[30rem] w-[30rem] rounded-full bg-moss-100/80 blur-[120px]" />
        <div className="noise-overlay absolute inset-0" />
      </div>

      <div className="container-ed pb-12 pt-28 sm:pt-32 lg:pb-20 lg:pt-36">
        <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6">
          <Reveal className="relative z-10">
            <span className="eyebrow eyebrow-line text-berry">ChillChaska · Virar East</span>

            <h1 className="mt-5 font-serif text-[clamp(3.6rem,8.4vw,7.4rem)] leading-[0.86] tracking-[-0.03em] text-espresso">
              More Than
              <br />a <em className="italic text-berry">Drink.</em>
            </h1>

            <p className="mt-6 max-w-lg text-pretty text-[15px] leading-relaxed text-espresso/65 sm:text-base">
              Cold-spun milkshakes, muddled mojitos, house-brewed cola and slow-steeped iced teas —
              every layer dropped in front of you. Pick a glass, choose your flavour, make it yours.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <GlowButton to="/customize" variant="berry" size="lg" iconRight={ArrowRight}>
                Build your pour
              </GlowButton>
              <GlowButton href="#explore" variant="secondary" size="lg" icon={ArrowDownRight}>
                Explore drinks
              </GlowButton>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-espresso/10 pt-6">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.2em] text-espresso/45">
                    {stat.label}
                  </dt>
                  <dd className="mt-1 font-serif text-3xl leading-none text-espresso">{stat.value}</dd>
                </div>
              ))}
            </dl>

            <div
              id="today"
              className="mt-9 flex max-w-lg scroll-mt-32 items-center gap-4 rounded-[1.75rem] border border-espresso/10 bg-white/55 p-4 shadow-soft backdrop-blur-md"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-espresso text-cream">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-berry">
                  Today's Special
                </p>
                <p className="mt-0.5 font-serif text-xl leading-tight text-espresso sm:text-2xl">
                  Berry Matcha Cloud <span className="text-espresso/35">·</span> ₹189
                </p>
                <p className="mt-0.5 text-xs text-espresso/55">
                  Ceremonial matcha, strawberry puree, oat cream.
                </p>
              </div>
              <Link
                to="/customize?category=milkshake&flavor=matcha"
                aria-label="Build Today's Special: Berry Matcha Cloud"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-espresso/15 text-espresso transition hover:bg-espresso hover:text-cream"
              >
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.12} className="relative">
            <div className="relative mx-auto aspect-[10/11] w-full max-w-[600px]">
              <div
                aria-hidden="true"
                className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle_at_50%_58%,rgba(158,42,69,0.13),rgba(46,61,43,0.09)_42%,transparent_68%)]"
              />
              <Suspense fallback={<SceneFallback />}>
                <DrinkScene variant="landing" className="absolute inset-0" />
              </Suspense>
              <ExplodedLabels />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
