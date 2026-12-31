import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowDownRight, Sparkles } from 'lucide-react';
import Reveal from './ui/Reveal.jsx';
import GlowButton from './ui/GlowButton.jsx';

const stats = [
  { label: 'Glass shapes', value: '04' },
  { label: 'Real flavours', value: '11' },
  { label: 'Shortcuts', value: 'Zero' },
];

export default function HeroVideo() {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const playVideo = async () => {
      try {
        await video.play();
        setIsPlaying(true);
      } catch (error) {
        // Autoplay was prevented, show play button or fallback
        console.log('Autoplay prevented:', error);
        setIsPlaying(false);
      }
    };

    // Try to play immediately
    playVideo();

    // Also try on user interaction
    const handleInteraction = () => {
      if (!isPlaying) playVideo();
    };

    document.addEventListener('click', handleInteraction, { once: true });
    document.addEventListener('keydown', handleInteraction, { once: true });
    document.addEventListener('touchstart', handleInteraction, { once: true });

    return () => {
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('keydown', handleInteraction);
      document.removeEventListener('touchstart', handleInteraction);
    };
  }, [isPlaying]);

  const handleVideoLoad = () => {
    setVideoLoaded(true);
  };

  const handleVideoError = () => {
    console.error('Video failed to load');
    setVideoLoaded(false);
  };

  return (
    <section
      className="relative isolate overflow-hidden"
      style={{ height: '100vh', minHeight: '700px' }}
      aria-label="Hero section with video background"
    >
      {/* Full-screen Video Background */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          poster="/cold-poster.jpg"
          onCanPlay={handleVideoLoad}
          onError={handleVideoError}
          preload="auto"
        >
          <source src="/cold.mp4" type="video/mp4" />
        </video>

        {/* Gradient overlay for text readability */}
        <div
          className="absolute inset-0 bg-gradient-to-b
            from-espresso/60 via-espresso/40 to-espresso/70
            transition-opacity duration-1000"
          aria-hidden="true"
        />

        {/* Subtle noise texture */}
        <div className="noise-overlay absolute inset-0 opacity-10" aria-hidden="true" />
      </div>

      {/* Fallback for when video hasn't loaded */}
      {!videoLoaded && (
        <div
          className="absolute inset-0 -z-10 flex items-center justify-center bg-espresso"
          aria-hidden="true"
        >
          <div className="relative h-24 w-24">
            <span className="absolute inset-0 animate-ping rounded-full bg-berry/20" />
            <span className="absolute inset-2 rounded-full border border-espresso/15 bg-white/55 shadow-soft backdrop-blur" />
            <span className="absolute inset-0 grid place-items-center pb-1 font-serif text-4xl italic text-berry">
              cc
            </span>
          </div>
        </div>
      )}

      {/* Editorial Overlay Content */}
      <div className="relative z-10 flex h-full flex-col justify-between text-cream">
        {/* Top: Brand + Navigation */}
        <div className="container-ed pt-8 pb-4">
          <Reveal className="flex items-center justify-between mix-blend-difference">
            <span className="eyebrow eyebrow-line text-cream/80">
              ChillChaska · Virar East
            </span>
            <div className="flex items-center gap-4 text-cream/60 text-sm font-medium">
              <span className="hidden sm:block">Menu</span>
              <span className="hidden sm:block">Our Story</span>
              <span className="hidden sm:block">Find Us</span>
              <GlowButton to="/customize" variant="cream" size="sm" iconRight={ArrowRight} className="mix-blend-difference">
                Build Your Pour
              </GlowButton>
            </div>
          </Reveal>
        </div>

        {/* Center: Main Headline */}
        <div className="container-ed flex-1 flex items-center">
          <Reveal className="w-full max-w-5xl mix-blend-difference">
            <span className="eyebrow eyebrow-line text-cream/80 mb-4 block">
              More Than a Drink
            </span>

            <h1 className="font-serif text-[clamp(4rem,12vw,14rem)] leading-[0.82] tracking-[-0.04em] text-cream select-none">
              <span className="block">COLD</span>
              <span className="block">BREWED</span>
              <span className="block italic text-berry/90">PERFECTION</span>
            </h1>

            <p className="mt-8 max-w-xl text-lg leading-relaxed text-cream/70">
              Zero-gravity ingredients. Cinematic pours. Your glass, your rules.
              Experience the art of cold beverages like never before.
            </p>

            <div className="mt-12 flex flex-wrap items-center gap-4">
              <GlowButton to="/customize" variant="cream" size="lg" iconRight={ArrowRight} className="mix-blend-difference">
                Build Your Pour
              </GlowButton>
              <GlowButton href="#explore" variant="outlineCream" size="lg" icon={ArrowDownRight} className="mix-blend-difference">
                Explore Drinks
              </GlowButton>
            </div>
          </Reveal>
        </div>

        {/* Bottom: Stats + Scroll Indicator */}
        <div className="container-ed pb-12">
          <Reveal delay={0.2} className="grid max-w-5xl grid-cols-3 gap-6 border-t border-cream/10 pt-8 mix-blend-difference">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <dt className="text-[10px] font-bold uppercase tracking-[0.25em] text-cream/50">
                  {stat.label}
                </dt>
                <dd className="mt-2 font-serif text-4xl leading-none text-cream sm:text-5xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </Reveal>

          <Reveal delay={0.3} className="mt-10 flex items-center justify-center gap-2 text-cream/50 mix-blend-difference animate-bounce" style={{ animationDuration: '2s' }}>
            <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Scroll</span>
            <ArrowDownRight className="h-5 w-5" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}