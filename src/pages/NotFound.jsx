import { ArrowRight, CupSoda } from 'lucide-react';
import GlowButton from '../components/ui/GlowButton.jsx';

export default function NotFound() {
  return (
    <section className="relative isolate flex min-h-[72vh] items-center overflow-hidden bg-cream pb-20 pt-32 text-espresso sm:pt-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-24 top-1/4 h-[26rem] w-[26rem] rounded-full bg-berry-100/80 blur-[130px]" />
        <div className="absolute -right-20 bottom-10 h-[24rem] w-[24rem] rounded-full bg-moss-100/80 blur-[130px]" />
        <div className="noise-overlay absolute inset-0" />
      </div>

      <div className="container-ed">
        <div className="mx-auto max-w-2xl text-center">
          <p
            className="font-serif text-[7rem] italic leading-none tracking-[-0.03em] text-berry sm:text-[9rem]"
            aria-hidden="true"
          >
            404
          </p>
          <span className="eyebrow eyebrow-line mt-2 justify-center text-espresso/50">
            <CupSoda className="h-3.5 w-3.5 text-berry" aria-hidden="true" />
            Lost in the cold room
          </span>
          <h1 className="mt-4 text-balance font-serif text-[clamp(2.6rem,6vw,4.5rem)] leading-[0.92] tracking-[-0.025em] text-espresso">
            This glass is <em className="italic text-berry">empty.</em>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-pretty text-sm leading-relaxed text-espresso/60 sm:text-base">
            The page you were sipping from does not exist — or it melted. Let us pour you somewhere
            better.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <GlowButton to="/" variant="berry" size="lg" iconRight={ArrowRight}>
              Back to ChillChaska
            </GlowButton>
            <GlowButton to="/customize" variant="secondary" size="lg">
              Build your pour
            </GlowButton>
          </div>
        </div>
      </div>
    </section>
  );
}
