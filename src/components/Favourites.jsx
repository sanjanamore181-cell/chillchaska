import { Link } from 'react-router-dom';
import { ArrowUpRight, Star } from 'lucide-react';
import { GlassArt } from './DrinkArt.jsx';
import Reveal from './ui/Reveal.jsx';
import { formatPrice, signatureDrinks } from '../lib/drinks.js';

export default function Favourites() {
  return (
    <section
      id="favourites"
      className="relative scroll-mt-24 overflow-hidden bg-espresso py-20 text-cream sm:py-24 lg:py-28"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-24 top-10 h-[26rem] w-[26rem] rounded-full bg-berry/25 blur-[130px]" />
        <div className="absolute -right-24 bottom-0 h-[26rem] w-[26rem] rounded-full bg-moss/60 blur-[140px]" />
        <div className="noise-overlay absolute inset-0 opacity-[0.07]" />
      </div>

      <div className="container-ed">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Reveal className="max-w-3xl">
            <span className="eyebrow eyebrow-line text-berry-300">Straight from the counter</span>
            <h2 className="mt-4 font-serif text-[clamp(2.8rem,6.4vw,5.4rem)] leading-[0.9] tracking-[-0.025em] text-cream">
              Customer's <em className="italic text-berry-300">Favourite.</em>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="max-w-sm lg:pb-2">
            <p className="text-sm leading-relaxed text-cream/60 sm:text-[15px]">
              The three cups that keep Virar East coming back. Same recipe every time — or remix
              them in the atelier and make one yours.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3 lg:mt-14 lg:gap-6">
          {signatureDrinks.map((drink, index) => (
            <Reveal key={drink.id} delay={0.08 * index}>
              <article className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-cream/10 bg-[#231B17] p-5 transition-colors duration-500 hover:border-cream/25 sm:p-6">
                <div
                  className="relative mb-5 flex h-60 items-center justify-center overflow-hidden rounded-[1.5rem]"
                  style={{
                    backgroundImage: `radial-gradient(circle at 50% 46%, ${drink.art.top}38, rgba(244,239,230,0.04) 58%, transparent 76%)`,
                  }}
                >
                  <span className="absolute left-3 top-3 rounded-full border border-cream/15 bg-espresso/50 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-cream/85 backdrop-blur">
                    {drink.tag}
                  </span>
                  <GlassArt
                    {...drink.art}
                    className="h-[94%] w-auto drop-shadow-2xl transition-transform duration-700 ease-silk group-hover:-rotate-2 group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-1 flex-col">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-berry-300">
                      {drink.kind}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-cream/60">
                      <Star className="h-3.5 w-3.5 fill-berry-300 text-berry-300" aria-hidden="true" />
                      {drink.rating}
                    </span>
                  </div>

                  <h3 className="mt-2 font-serif text-[1.9rem] leading-[1.02] tracking-[-0.015em] text-cream">
                    {drink.name}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-cream/55">{drink.note}</p>

                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-cream/10 pt-5">
                    <span className="font-serif text-2xl text-cream">{formatPrice(drink.price)}</span>
                    <Link
                      to={`/customize?category=${drink.category}&flavor=${drink.flavor}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-cream/25 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-cream hover:text-espresso"
                    >
                      Make it yours
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
