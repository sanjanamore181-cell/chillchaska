import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { CategoryArt } from './DrinkArt.jsx';
import Reveal from './ui/Reveal.jsx';

const tiles = [
  {
    id: 'milkshake',
    n: '01',
    name: 'Milkshakes',
    line: 'Thick, cold-spun, dessert-grade.',
    from: '149',
    bg: 'bg-[#EFDCD3]',
    text: 'text-espresso',
    sub: 'text-espresso/60',
    num: 'text-berry',
    pill: 'border-espresso/20 text-espresso group-hover:border-espresso',
  },
  {
    id: 'mojito',
    n: '02',
    name: 'Mojitos',
    line: 'Fizzy, muddled, 0% ABV.',
    from: '129',
    bg: 'bg-moss',
    text: 'text-cream',
    sub: 'text-cream/65',
    num: 'text-moss-200',
    pill: 'border-cream/25 text-cream group-hover:border-cream',
  },
  {
    id: 'cola',
    n: '03',
    name: 'Cold Drinks',
    line: 'House-brewed, spiced, bold.',
    from: '99',
    bg: 'bg-espresso',
    text: 'text-cream',
    sub: 'text-cream/60',
    num: 'text-berry-300',
    pill: 'border-cream/25 text-cream group-hover:border-cream',
  },
  {
    id: 'iced-tea',
    n: '04',
    name: 'Iced Teas',
    line: 'Cold-brewed, bright, smooth.',
    from: '109',
    bg: 'bg-berry',
    text: 'text-cream',
    sub: 'text-cream/70',
    num: 'text-berry-200',
    pill: 'border-cream/30 text-cream group-hover:border-cream',
  },
  {
    id: 'coffee',
    n: '05',
    name: 'Coffees',
    line: 'Rich, velvety, ice-cold.',
    from: '139',
    bg: 'bg-[#2D1B0E]',
    text: 'text-cream',
    sub: 'text-cream/65',
    num: 'text-amber-200',
    pill: 'border-cream/25 text-cream group-hover:border-cream',
  },
];

export default function ExploreDrinks() {
  return (
    <section id="explore" className="relative scroll-mt-24 overflow-hidden bg-cream py-20 sm:py-24 lg:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute right-0 top-10 h-80 w-80 rounded-full bg-berry-100/60 blur-[120px]" />
        <div className="noise-overlay absolute inset-0" />
      </div>

      <div className="container-ed">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Reveal className="max-w-2xl">
            <span className="eyebrow eyebrow-line text-berry">The Menu</span>
            <h2 className="mt-4 font-serif text-[clamp(2.8rem,6.4vw,5.4rem)] leading-[0.9] tracking-[-0.025em]">
              Explore <em className="italic text-berry">Drinks.</em>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="max-w-sm lg:pb-2">
            <p className="text-sm leading-relaxed text-espresso/60 sm:text-[15px]">
              Five families of cold. Pick a lane and make it yours in 3D — glass, flavour, ice and
              toppings, layered one by one.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:mt-14 lg:grid-cols-5">
          {tiles.map((tile, index) => (
            <Reveal key={tile.id} delay={0.06 * index}>
              <Link
                to={`/customize?category=${tile.id}`}
                className={`group relative flex h-full min-h-[380px] flex-col justify-between overflow-hidden rounded-[2rem] p-6 transition-transform duration-500 ease-silk hover:-translate-y-1.5 sm:min-h-[400px] ${tile.bg} ${tile.text}`}
              >
                <div className="relative z-10 flex items-start justify-between">
                  <span className={`font-serif text-2xl italic leading-none ${tile.num}`}>{tile.n}</span>
                  <span
                    className={`grid h-10 w-10 place-items-center rounded-full border transition-colors duration-300 ${
                      tile.id === 'coffee'
                        ? 'border-amber-300/30 bg-amber text-cream'
                        : 'border-cream/25 text-cream'
                    }`}
                    aria-hidden="true"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-3 bottom-[86px] w-[60%] max-w-[190px] transition-transform duration-700 ease-silk group-hover:-rotate-2 group-hover:scale-105"
                >
                  <CategoryArt categoryId={tile.id} className="h-auto w-full drop-shadow-xl" />
                </div>

                <div className="relative z-10">
                  <h3 className={`font-serif text-[2.15rem] leading-[0.95] tracking-[-0.015em] ${tile.text}`}>
                    {tile.name}
                  </h3>
                  <p className={`mt-2 text-[13px] leading-snug ${tile.sub}`}>{tile.line}</p>
                  <div
                    className={`mt-5 flex items-center justify-between border-t pt-4 text-[10px] font-bold uppercase tracking-[0.18em] ${tile.pill.split(' ')[0]} ${tile.num}`}
                  >
                    <span>From ₹{tile.from}</span>
                    <span className="inline-flex items-center gap-1">
                      Build this
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}