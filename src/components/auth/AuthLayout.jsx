import { CupSoda, MapPin, Snowflake, Sparkles } from 'lucide-react';
import { GlassArt } from '../DrinkArt.jsx';
import { brand } from '../../lib/brand.js';

const asideStats = [
  { icon: CupSoda, label: '4 glass shapes' },
  { icon: Snowflake, label: 'Ice, your way' },
  { icon: Sparkles, label: 'Scratch rewards' },
];

export default function AuthLayout({ eyebrow, title, accent, description, children, footer }) {
  return (
    <div className="relative isolate overflow-hidden bg-cream pb-16 pt-28 text-espresso sm:pt-32 lg:pb-24 lg:pt-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-40 top-[-12%] h-[34rem] w-[34rem] rounded-full bg-berry-100/80 blur-[130px]" />
        <div className="absolute -right-32 top-[12%] h-[30rem] w-[30rem] rounded-full bg-moss-100/90 blur-[130px]" />
        <div className="noise-overlay absolute inset-0" />
      </div>

      <div className="container-ed">
        <div className="grid items-stretch gap-5 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6">
          <aside className="relative hidden flex-col justify-between gap-8 overflow-hidden rounded-[2.25rem] bg-espresso p-9 text-cream lg:flex xl:p-11">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-berry/35 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-moss/60 blur-3xl"
            />
            <div aria-hidden="true" className="noise-overlay absolute inset-0 opacity-[0.07]" />

            <div className="relative">
              <span className="eyebrow eyebrow-line text-berry-300">The ChillChaska Atelier</span>
              <p className="mt-6 font-serif text-[3rem] leading-[0.92] tracking-[-0.025em] text-cream xl:text-[3.5rem]">
                Poured to order.
                <span className="mt-1 block italic text-berry-300">Built by you.</span>
              </p>
              <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-cream/60">
                Pick the glass, layer the flavour, float the ice and finish it with a topping. Your
                pour is rendered live in 3D, then chilled to 4°C at our Virar East bar.
              </p>
            </div>

            <div className="relative flex flex-col items-center">
              <div className="relative h-60 w-60" aria-hidden="true">
                <div className="absolute inset-0 animate-spin-slow rounded-full border border-cream/10">
                  <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-berry-300 shadow-[0_0_18px_4px_rgba(224,144,164,0.55)]" />
                  <span className="absolute bottom-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-moss-200" />
                </div>
                <div className="absolute inset-4 rounded-full border border-dashed border-cream/10" />
                <div className="absolute inset-8 rounded-full bg-[radial-gradient(circle_at_50%_45%,rgba(241,197,207,0.28),rgba(46,61,43,0.28)_55%,transparent_75%)] blur-xl" />
                <GlassArt
                  top="#F6B4C6"
                  bottom="#9E2A45"
                  accent="#F1C5CF"
                  foam
                  berry
                  className="absolute inset-0 h-full w-full animate-float-slow drop-shadow-2xl"
                />
              </div>
              <div className="-mt-2 flex flex-wrap justify-center gap-2">
                {asideStats.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <span
                      key={stat.label}
                      className="inline-flex items-center gap-2 rounded-full border border-cream/10 bg-cream/[0.06] px-3.5 py-2 text-[11px] font-semibold text-cream/80 backdrop-blur-xl"
                    >
                      <Icon className="h-3.5 w-3.5 text-berry-300" aria-hidden="true" />
                      {stat.label}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="relative flex flex-wrap items-end justify-between gap-4 border-t border-cream/10 pt-6">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-cream/55">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-berry-300" aria-hidden="true" />
                <address className="not-italic">{brand.address}</address>
              </p>
              <p className="font-serif text-lg italic text-cream/75">{brand.hashtag}</p>
            </div>
          </aside>

          <section className="glass-light relative flex flex-col justify-center overflow-hidden rounded-[2rem] p-6 sm:p-9 lg:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-berry-100/80 blur-3xl"
            />

            <div className="relative mx-auto w-full max-w-md">
              {eyebrow ? <p className="eyebrow eyebrow-line text-berry">{eyebrow}</p> : null}

              <h1 className="mt-4 text-balance font-serif text-[clamp(2.4rem,4vw,3.25rem)] leading-[0.94] tracking-[-0.02em] text-espresso">
                {title}
                {accent ? <span className="mt-1 block italic text-berry">{accent}</span> : null}
              </h1>

              {description ? (
                <p className="mt-4 text-pretty text-sm leading-relaxed text-espresso/60 sm:text-[0.95rem]">
                  {description}
                </p>
              ) : null}

              <div className="mt-8">{children}</div>
              {footer ? <div className="mt-7">{footer}</div> : null}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
