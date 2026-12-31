import { ArrowRight, Mail, MapPin } from 'lucide-react';
import Reveal from './ui/Reveal.jsx';
import GlowButton from './ui/GlowButton.jsx';
import { brand } from '../lib/brand.js';

const steps = [
  {
    n: '01',
    title: 'Pick your glass',
    text: 'Tumbler, goblet, flute or mason — every silhouette changes how the chill sits.',
  },
  {
    n: '02',
    title: 'Layer your flavour',
    text: 'Real fruit, cold cream, soda or house-brewed cola, dropped in one ingredient at a time.',
  },
  {
    n: '03',
    title: 'Scratch & sip',
    text: 'Confirm your pour, scratch the foil and pocket a little reward for your next visit.',
  },
];

export default function OurStory() {
  return (
    <section id="story" className="relative scroll-mt-24 overflow-hidden bg-cream py-20 sm:py-24 lg:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-24 top-1/3 h-[24rem] w-[24rem] rounded-full bg-berry-100/70 blur-[120px]" />
        <div className="absolute -bottom-16 right-0 h-[22rem] w-[22rem] rounded-full bg-moss-100/80 blur-[120px]" />
        <div className="noise-overlay absolute inset-0" />
      </div>

      <div className="container-ed">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <Reveal>
            <span className="eyebrow eyebrow-line text-berry">Our Story</span>
            <h2 className="mt-4 font-serif text-[clamp(2.8rem,6vw,5rem)] leading-[0.9] tracking-[-0.025em]">
              A small counter
              <br />
              with a <em className="italic text-berry">big chaska.</em>
            </h2>

            <div className="mt-7 max-w-xl space-y-4 text-[15px] leading-relaxed text-espresso/65">
              <p>
                ChillChaska started with a simple belief: a cold drink should be more than something
                you finish. It should slow the evening down — a little ritual, poured to order.
              </p>
              <p>
                Every cup starts the same way. Real fruit, real cream, real tea leaves and a house
                cola brewed in small batches. Nothing artificial, nothing rushed, nothing poured
                from a pump.
              </p>
              <p>
                We are tucked away in Virar East, near Kinjal Mart. Come for the strawberry
                milkshake, stay for the music, leave with a scratch card.
              </p>
            </div>

            <blockquote className="mt-9 border-l-2 border-berry pl-6">
              <p className="font-serif text-2xl italic leading-tight text-espresso sm:text-3xl">
                “Cold drinks. Warm people. Zero shortcuts.”
              </p>
              <footer className="mt-3 text-[10px] font-bold uppercase tracking-[0.24em] text-espresso/45">
                The ChillChaska counter
              </footer>
            </blockquote>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <GlowButton to="/customize" variant="berry" size="lg" iconRight={ArrowRight}>
                Build your pour
              </GlowButton>
              <a
                href={`mailto:${brand.email}`}
                className="inline-flex items-center gap-2 rounded-full border border-espresso/20 px-6 py-4 text-[11px] font-bold uppercase tracking-[0.18em] text-espresso transition hover:bg-espresso hover:text-cream"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Say hello
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.12} className="flex flex-col gap-4">
            <ol className="space-y-3">
              {steps.map((step) => (
                <li
                  key={step.n}
                  className="flex gap-5 rounded-[1.75rem] border border-espresso/10 bg-white/45 p-5 backdrop-blur-sm sm:p-6"
                >
                  <span className="font-serif text-3xl italic leading-none text-berry sm:text-4xl">
                    {step.n}
                  </span>
                  <div>
                    <h3 className="font-serif text-2xl leading-tight text-espresso">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-espresso/60">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="relative overflow-hidden rounded-[2rem] bg-espresso p-7 text-cream sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-berry/30 blur-3xl"
              />
              <div className="relative">
                <p className="eyebrow text-berry-300">Find us</p>
                <h3 className="mt-3 font-serif text-3xl leading-none text-cream sm:text-4xl">
                  See you at the <em className="italic text-berry-300">counter.</em>
                </h3>
                <ul className="mt-6 space-y-4 text-sm text-cream/65">
                  <li className="flex gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-berry-300" aria-hidden="true" />
                    <address className="not-italic leading-relaxed">{brand.address}</address>
                  </li>
                  <li className="flex gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-berry-300" aria-hidden="true" />
                    <a
                      href={`mailto:${brand.email}`}
                      className="break-all leading-relaxed underline-offset-4 transition hover:text-cream hover:underline"
                    >
                      {brand.email}
                    </a>
                  </li>
                </ul>
                <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-berry-300/30 bg-berry/20 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.22em] text-berry-200">
                  {brand.hashtag}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
