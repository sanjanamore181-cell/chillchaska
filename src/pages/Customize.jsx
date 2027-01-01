import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  RotateCcw,
  Play,
  Sparkles,
} from 'lucide-react';
import ExplodedLabels from '../components/ExplodedLabels.jsx';
import SceneFallback from '../components/SceneFallback.jsx';
import ScratchCard from '../components/ScratchCard.jsx';
import GlowButton from '../components/ui/GlowButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { brand } from '../lib/brand.js';
import {
  categories,
  categoryById,
  flavorById,
  flavors,
  formatPrice,
  glassById,
  glassShapes,
  iceById,
  iceLevels,
  recipePrice,
  recipeSummary,
  toppingById,
  toppings,
} from '../lib/drinks.js';
import { saveDrinkOrder, saveScratchReward } from '../lib/orders.js';

const DrinkScene = lazy(() => import('../three/DrinkScene.jsx'));

const LABELS_BY_STEP = [[], ['milk'], ['strawberry', 'matcha', 'puree'], ['ice'], ['cream']];

const VIEW_MODES = [
  { label: 'Live', value: false },
  { label: 'Finished', value: true },
];

const GLASS_GLYPHS = {
  tumbler: 'M8 5 H24 L21 39 H11 Z',
  goblet: 'M8 5 H24 C24 19 20 25 16 25 C12 25 8 19 8 5 Z M16 25 V37 M11 39 H21',
  flute: 'M11.5 4 H20.5 C20.5 20 18 27 16 27 C14 27 11.5 20 11.5 4 Z M16 27 V37 M12 39 H20',
  mason: 'M9 9 H23 V39 H9 Z M9 13.5 H23 M11.5 9 V5.5 M20.5 9 V5.5',
};

function GlassGlyph({ shape, className = '' }) {
  return (
    <svg
      viewBox="0 0 32 44"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d={GLASS_GLYPHS[shape] ?? GLASS_GLYPHS.tumbler} />
    </svg>
  );
}

function readInitialRecipe(searchParams) {
  const category = searchParams.get('category');
  const flavor = searchParams.get('flavor');
  const glass = searchParams.get('glass');
  return {
    glass: Object.hasOwn(glassById, glass) ? glass : 'tumbler',
    category: Object.hasOwn(categoryById, category) ? category : null,
    flavor: Object.hasOwn(flavorById, flavor) ? flavor : null,
    ice: null,
    toppings: [],
  };
}

function pickOpenStep(recipe) {
  if (!recipe.category) return 1;
  if (!recipe.flavor) return 2;
  if (!recipe.ice) return 3;
  return 4;
}

export default function Customize() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [recipe, setRecipe] = useState(() => readInitialRecipe(searchParams));
  const [openStep, setOpenStep] = useState(() => pickOpenStep(readInitialRecipe(searchParams)));
  const [replay, setReplay] = useState(0);
  const [layered, setLayered] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [error, setError] = useState('');
  const [scratchOpen, setScratchOpen] = useState(false);
  const [rewardClaimed, setRewardClaimed] = useState(false);
  const advanceTimer = useRef(null);
  const preview = useRef(null);
  const advancing = useRef(false);

  useEffect(
    () => () => {
      window.clearTimeout(advanceTimer.current);
    },
    [],
  );

  const price = recipePrice(recipe);
  const toppingLabels = recipe.toppings
    .map((id) => toppingById[id]?.label)
    .filter(Boolean);
  const summary = [...recipeSummary(recipe), ...toppingLabels].join(' · ');
  const ready = Boolean(recipe.glass && recipe.category && recipe.flavor && recipe.ice);
  const visibleLabels = !recipe.category && !recipe.flavor && !recipe.ice && !recipe.toppings.length && !layered
    ? LABELS_BY_STEP[openStep] ?? [] : [];
  const canReset = Boolean(
    recipe.category ||
      recipe.flavor ||
      recipe.ice ||
      recipe.toppings.length ||
      recipe.glass !== 'tumbler' ||
      confirmed,
  );

  const goNext = (step) => {
    window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => {
      advancing.current = true;
      setOpenStep(step);
    }, 240);
  };

  const selectGlass = (id) => {
    if (confirmed) return;
    setRecipe((current) => ({ ...current, glass: id }));
    goNext(1);
  };

  const selectCategory = (id) => {
    if (confirmed) return;
    setRecipe((current) => ({ ...current, category: id }));
    goNext(2);
  };

  const selectFlavor = (id) => {
    if (confirmed) return;
    setRecipe((current) => ({ ...current, flavor: id }));
    goNext(3);
  };

  const selectIce = (id) => {
    if (confirmed) return;
    setRecipe((current) => ({ ...current, ice: id }));
    goNext(4);
  };

  const toggleTopping = (id) => {
    if (confirmed) return;
    setRecipe((current) => ({
      ...current,
      toppings: current.toppings.includes(id)
        ? current.toppings.filter((item) => item !== id)
        : [...current.toppings, id],
    }));
  };

  const toggleStep = (index) => {
    if (confirmed) return;
    advancing.current = false;
    window.clearTimeout(advanceTimer.current);
    setOpenStep((current) => (current === index ? null : index));
  };

  const handleConfirm = async () => {
    if (!ready || confirming || confirmed) return;
    window.clearTimeout(advanceTimer.current);
    if (!user?.id) {
      setError('Please sign in again to confirm your order.');
      return;
    }

    setConfirming(true);
    setError('');

    const result = await saveDrinkOrder({
      user,
      recipe: { ...recipe, toppings: [...recipe.toppings] },
      price,
      summary,
    });

    setConfirming(false);

    if (result.error) {
      setError(result.error.message || 'We could not save your order. Please try again.');
      return;
    }

    setOrderId(result.data?.id ?? null);
    setConfirmed(true);
    setRewardClaimed(false);
    setOpenStep(null);
    setScratchOpen(true);
  };

  const closeScratch = useCallback(() => setScratchOpen(false), []);

  const handleScratchReveal = useCallback(
    (message) => {
      setRewardClaimed(true);
      if (!user?.id) return;
      saveScratchReward({
        user,
        orderId: orderId ?? null,
        message,
        discountCode: brand.discountCode,
      }).then(({ error: rewardError }) => {
        if (rewardError) console.warn('Scratch reward could not be saved:', rewardError.message);
      });
    },
    [user, orderId],
  );

  const handleReset = () => {
    window.clearTimeout(advanceTimer.current);
    advancing.current = false;
    setRecipe({ glass: 'tumbler', category: null, flavor: null, ice: null, toppings: [] });
    setOpenStep(1);
    setLayered(false);
    setConfirming(false);
    setConfirmed(false);
    setOrderId(null);
    setRewardClaimed(false);
    setError('');
    setScratchOpen(false);
  };

  const steps = [
    {
      title: 'Glass shape',
      hint: 'Pick the silhouette',
      done: Boolean(recipe.glass),
      summary: glassById[recipe.glass]?.label,
    },
    {
      title: 'Drink category',
      hint: 'Milkshake, mojito, cola, iced tea or coffee',
      done: Boolean(recipe.category),
      summary: categoryById[recipe.category]?.label,
    },
    {
      title: 'Flavour',
      hint: 'Pick the leading note',
      done: Boolean(recipe.flavor),
      summary: recipe.flavor
        ? `${flavorById[recipe.flavor].label} · +${formatPrice(flavorById[recipe.flavor].price)}`
        : null,
    },
    {
      title: 'Ice level',
      hint: 'How much clink?',
      done: Boolean(recipe.ice),
      summary: iceById[recipe.ice]?.label,
    },
    {
      title: 'Toppings',
      hint: 'Choose your extras',
      done: recipe.toppings.length > 0,
      summary: recipe.toppings.length
        ? recipe.toppings.map((id) => toppingById[id].label).join(', ')
        : 'None yet',
    },
  ];

  const renderOptions = (index) => {
    if (index === 0) {
      return (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {glassShapes.map((shape) => {
            const active = recipe.glass === shape.id;
            return (
              <button
                key={shape.id}
                type="button"
                onClick={() => selectGlass(shape.id)}
                aria-pressed={active}
                className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all duration-300 sm:p-4 ${
                  active
                    ? 'border-espresso bg-espresso text-cream shadow-pill-dark'
                    : 'border-espresso/10 bg-white/70 hover:-translate-y-0.5 hover:border-espresso/25'
                }`}
              >
                <span
                  className={`grid h-14 w-11 shrink-0 place-items-center rounded-xl ${
                    active ? 'bg-cream/10 text-cream' : 'bg-cream-100 text-espresso/70'
                  }`}
                >
                  <GlassGlyph shape={shape.id} className="h-9 w-7" />
                </span>
                <span className="min-w-0">
                  <span
                    className={`block font-serif text-lg leading-tight ${
                      active ? 'text-cream' : 'text-espresso'
                    }`}
                  >
                    {shape.label}
                  </span>
                  <span
                    className={`mt-1 block text-[11px] leading-snug ${
                      active ? 'text-cream/65' : 'text-espresso/50'
                    }`}
                  >
                    {shape.blurb}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    if (index === 1) {
      return (
        <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3">
          {categories.map((category) => {
            const active = recipe.category === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => selectCategory(category.id)}
                aria-pressed={active}
                className={`rounded-2xl border p-4 text-left transition-all duration-300 ${
                  active
                    ? 'border-berry bg-berry text-cream shadow-pill-berry'
                    : 'border-espresso/10 bg-white/70 hover:-translate-y-0.5 hover:border-espresso/25'
                }`}
              >
                <span className="flex items-center justify-between gap-3">
                  <span
                    className={`font-serif text-xl leading-none ${
                      active ? 'text-cream' : 'text-espresso'
                    }`}
                  >
                    {category.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`h-5 w-5 shrink-0 rounded-full ring-2 ring-inset ${
                      active ? 'ring-cream/40' : 'ring-espresso/10'
                    }`}
                    style={{ backgroundColor: category.base.top }}
                  />
                </span>
                <span
                  className={`mt-2 block text-[11px] leading-snug ${
                    active ? 'text-cream/75' : 'text-espresso/50'
                  }`}
                >
                  {category.tagline}
                </span>
                <span
                  className={`mt-3 inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${
                    active ? 'bg-cream/15 text-cream' : 'bg-cream-100 text-espresso/60'
                  }`}
                >
                  {formatPrice(category.price)}
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    if (index === 2) {
      return (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {flavors.map((flavor) => {
            const active = recipe.flavor === flavor.id;
            return (
              <button
                key={flavor.id}
                type="button"
                onClick={() => selectFlavor(flavor.id)}
                aria-pressed={active}
                className={`rounded-2xl border p-3 text-left transition-all duration-300 ${
                  active
                    ? 'border-espresso bg-espresso text-cream shadow-pill-dark'
                    : 'border-espresso/10 bg-white/70 hover:-translate-y-0.5 hover:border-espresso/25'
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 rounded-full ring-2 ring-white/40"
                    style={{ backgroundColor: flavor.dot }}
                  />
                  <span
                    className={`text-[10px] font-bold ${
                      active ? 'text-cream/60' : 'text-espresso/40'
                    }`}
                  >
                    +{formatPrice(flavor.price)}
                  </span>
                </span>
                <span
                  className={`mt-2.5 block font-serif text-lg leading-none ${
                    active ? 'text-cream' : 'text-espresso'
                  }`}
                >
                  {flavor.label}
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    if (index === 3) {
      return (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {iceLevels.map((level) => {
            const active = recipe.ice === level.id;
            return (
              <button
                key={level.id}
                type="button"
                onClick={() => selectIce(level.id)}
                aria-pressed={active}
                className={`rounded-2xl border p-3.5 text-left transition-all duration-300 ${
                  active
                    ? 'border-espresso bg-espresso text-cream shadow-pill-dark'
                    : 'border-espresso/10 bg-white/70 hover:-translate-y-0.5 hover:border-espresso/25'
                }`}
              >
                <span className="flex h-5 items-center gap-1" aria-hidden="true">
                  {level.count === 0 ? (
                    <span
                      className={`h-[2px] w-4 rounded-full ${
                        active ? 'bg-cream/50' : 'bg-espresso/25'
                      }`}
                    />
                  ) : (
                    Array.from({ length: level.count }).map((_, cubeIndex) => (
                      <span
                        key={cubeIndex}
                        className={`h-2.5 w-2.5 rotate-12 rounded-[3px] border ${
                          active
                            ? 'border-cream/60 bg-cream/20'
                            : 'border-espresso/25 bg-berry-100/70'
                        }`}
                      />
                    ))
                  )}
                </span>
                <span
                  className={`mt-2 block font-serif text-lg leading-none ${
                    active ? 'text-cream' : 'text-espresso'
                  }`}
                >
                  {level.label}
                </span>
                <span
                  className={`mt-1.5 block text-[11px] leading-snug ${
                    active ? 'text-cream/65' : 'text-espresso/50'
                  }`}
                >
                  {level.blurb}
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    return (
      <div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
          {toppings.map((topping) => {
            const active = recipe.toppings.includes(topping.id);
            return (
              <button
                key={topping.id}
                type="button"
                onClick={() => toggleTopping(topping.id)}
                aria-pressed={active}
                className={`relative rounded-2xl border p-3.5 text-left transition-all duration-300 ${
                  active
                    ? 'border-espresso bg-espresso text-cream shadow-pill-dark'
                    : 'border-espresso/10 bg-white/70 hover:-translate-y-0.5 hover:border-espresso/25'
                }`}
              >
                <span className="flex items-start justify-between gap-2">
                  <span
                    className={`font-serif text-lg leading-tight ${
                      active ? 'text-cream' : 'text-espresso'
                    }`}
                  >
                    {topping.label}
                  </span>
                  <span
                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border transition ${
                      active
                        ? 'border-cream/30 bg-berry text-cream'
                        : 'border-espresso/15 text-transparent'
                    }`}
                  >
                    <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                </span>
                <span
                  className={`mt-1.5 block text-[11px] leading-snug ${
                    active ? 'text-cream/65' : 'text-espresso/50'
                  }`}
                >
                  {topping.blurb}
                </span>
                <span
                  className={`mt-2 block text-[11px] font-bold ${
                    active ? 'text-berry-200' : 'text-espresso/45'
                  }`}
                >
                  +{formatPrice(topping.price)}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-espresso/45">
          Toppings are optional. Pick as many as you like.
        </p>
      </div>
    );
  };

  return (
    <>
      <section className="relative isolate overflow-clip bg-cream pb-20 pt-28 text-espresso sm:pt-32 lg:pb-24 lg:pt-32">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-32 top-10 h-[30rem] w-[30rem] rounded-full bg-berry-100/70 blur-[130px]" />
          <div className="absolute -right-24 top-1/3 h-[28rem] w-[28rem] rounded-full bg-moss-100/80 blur-[130px]" />
          <div className="noise-overlay absolute inset-0" />
        </div>

        <div className="container-ed">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span className="eyebrow text-berry">The 3D Atelier</span>
              <h1 className="mt-4 font-serif text-[clamp(2.8rem,6vw,5rem)] leading-[0.9] tracking-[-0.025em]">
                Build your <em className="italic text-berry">pour.</em>
              </h1>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-espresso/60 lg:pb-1.5">
              Choose a glass, then add your flavour, ice and toppings.
              {!user && ' Guest preview · No orders will be placed.'}
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:mt-10 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)] lg:items-start lg:gap-8">
            <div ref={preview} className="sticky top-20 z-20 self-start lg:top-24">
              <div className="relative overflow-hidden rounded-[2.25rem] border border-espresso/10 bg-gradient-to-b from-cream-50 via-cream-100 to-[#E8DCC9] shadow-card">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                  <div className="absolute left-1/2 top-[42%] h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(158,42,69,0.14),rgba(46,61,43,0.1)_45%,transparent_70%)]" />
                  <div className="noise-overlay absolute inset-0" />
                </div>

                <div className="relative flex items-center justify-between gap-1 px-3 pt-2 lg:px-6 lg:pt-5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-espresso/10 bg-white/60 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-espresso/70 backdrop-blur">
                    <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-berry opacity-60" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-berry" />
                    </span>
                    3D <span className="hidden min-[380px]:inline">preview</span>
                  </span>

                  <div
                    role="group"
                    aria-label="Preview mode"
                    className="inline-flex rounded-full border border-espresso/10 bg-white/60 p-1 backdrop-blur"
                  >
                    {VIEW_MODES.map((mode) => {
                      const active = layered === mode.value;
                      return (
                        <button
                          key={mode.label}
                          type="button"
                          onClick={() => setLayered(mode.value)}
                          aria-pressed={active}
                          className={`rounded-full px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] transition ${
                            active
                              ? 'bg-espresso text-cream shadow-pill-dark'
                              : 'text-espresso/55 hover:text-espresso'
                          }`}
                        >
                          {mode.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="relative mx-auto aspect-square w-full max-w-[min(100%,31svh)] lg:max-w-[min(540px,62svh)]">
                  <Suspense fallback={<SceneFallback />}>
                    <DrinkScene
                      variant="customizer"
                      replay={replay}
                      recipe={recipe}
                      layered={layered}
                      className="absolute inset-0"
                    />
                  </Suspense>
                  <ExplodedLabels visible={visibleLabels} />
                </div>

                <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-espresso/10 px-3 py-2 lg:px-6 lg:py-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-espresso/45">
                      Your pour
                    </p>
                    <p
                      title={summary}
                      className="mt-0.5 truncate text-sm font-semibold text-espresso"
                    >
                      {summary || 'Pick a category to start pouring'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {recipe.category && (
                      <button
                        type="button"
                        onClick={() => { setLayered(false); setReplay(n => n + 1); }}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-espresso px-3 text-xs font-semibold text-cream motion-reduce:hidden"
                      >
                        <Play size={13} aria-hidden="true" /> Replay
                      </button>
                    )}
                    {canReset ? (
                      <button
                        type="button"
                        onClick={handleReset}
                        aria-label="Reset your pour"
                        title="Reset your pour"
                        className="grid h-9 w-9 place-items-center rounded-full border border-espresso/10 bg-white/60 text-espresso/55 transition hover:border-espresso/25 hover:text-espresso"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ) : null}
                    <p className="font-serif text-3xl leading-none text-espresso">
                      {formatPrice(price)}
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-3 hidden px-1 text-[11px] leading-relaxed text-espresso/40 lg:block">
                {layered
                  ? 'Finished shows the complete drink instantly.'
                  : 'Choose ingredients to watch them drop in. Replay shows the whole pour.'}
              </p>
            </div>

            <div>
              <ol className="space-y-3">
                {steps.map((step, index) => {
                  const isOpen = openStep === index;
                  const panelId = `step-panel-${index}`;
                  const buttonId = `step-button-${index}`;
                  return (
                    <li
                      key={step.title}
                      className={`relative overflow-hidden rounded-[1.75rem] border backdrop-blur-sm transition-colors duration-300 ${
                        isOpen
                          ? 'border-berry/25 bg-white/80 shadow-card'
                          : 'border-espresso/10 bg-white/50 hover:border-espresso/20'
                      }`}
                    >
                      <button
                        type="button"
                        id={buttonId}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleStep(index)}
                        disabled={confirmed}
                        className="flex w-full items-center gap-4 px-5 py-4 text-left disabled:cursor-default sm:px-6"
                      >
                        <span
                          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-bold transition-colors ${
                            isOpen
                              ? 'bg-berry text-cream'
                              : step.done
                                ? 'bg-espresso text-cream'
                                : 'border border-espresso/15 text-espresso/50'
                          }`}
                        >
                          {step.done && !isOpen ? (
                            <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                          ) : (
                            index + 1
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-serif text-[1.55rem] leading-none text-espresso sm:text-2xl">
                            {step.title}
                          </span>
                          <span
                            className={`mt-1 block truncate text-xs ${
                              step.done && !isOpen
                                ? 'font-semibold text-espresso/65'
                                : 'text-espresso/45'
                            }`}
                          >
                            {step.done && !isOpen ? step.summary : step.hint}
                          </span>
                        </span>
                        <ChevronDown
                          aria-hidden="true"
                          className={`h-4 w-4 shrink-0 text-espresso/40 transition-transform duration-300 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen ? (
                          <motion.div
                            key="panel"
                            id={panelId}
                            role="region"
                            aria-labelledby={buttonId}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                            onAnimationComplete={(target) => {
                              if (!advancing.current || target.opacity !== 1 || !preview.current) return;
                              advancing.current = false;
                              if (window.innerWidth >= 1024) return;
                              const button = document.getElementById(buttonId);
                              const top = button.getBoundingClientRect().top;
                              const belowPreview = preview.current.getBoundingClientRect().bottom + 12;
                              if (top < belowPreview || top > window.innerHeight - 150) {
                                window.scrollBy({ top: top - belowPreview, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
                              }
                            }}
                            className="overflow-hidden"
                          >
                            <div className="px-5 pb-6 sm:px-6">{renderOptions(index)}</div>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </li>
                  );
                })}
              </ol>

              {error ? (
                <div
                  role="alert"
                  className="mt-3 flex items-start gap-2.5 rounded-2xl border border-red-500/25 bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              ) : null}

              {confirmed ? (
                <div className="relative mt-3 overflow-hidden rounded-[1.75rem] bg-moss p-5 text-cream shadow-editorial sm:p-6">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-berry/35 blur-3xl"
                  />
                  <div aria-hidden="true" className="noise-overlay absolute inset-0 opacity-[0.08]" />
                  <div className="relative">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-cream text-moss">
                      <Check className="h-5 w-5" strokeWidth={2.6} aria-hidden="true" />
                    </span>
                    <h2 className="mt-4 font-serif text-3xl leading-none text-cream sm:text-4xl">
                      Order confirmed.
                    </h2>
                    <p className="mt-2.5 max-w-md text-sm leading-relaxed text-cream/70">
                      {summary ? `${summary}. ` : ''}We&apos;ve saved your pour (
                      {formatPrice(price)}) to your orders.{' '}
                      {rewardClaimed
                        ? 'Your reward is saved. Show it at the counter.'
                        : 'Scratch open your reward and we will see you at the counter.'}
                    </p>
                    <div className="mt-5 flex flex-wrap items-center gap-2.5">
                      {!rewardClaimed ? (
                        <GlowButton
                          type="button"
                          variant="berry"
                          size="sm"
                          icon={Sparkles}
                          onClick={() => setScratchOpen(true)}
                        >
                          Scratch your reward
                        </GlowButton>
                      ) : null}
                      <GlowButton to="/orders" variant="light" size="sm" iconRight={ArrowUpRight}>
                        My orders
                      </GlowButton>
                      <GlowButton
                        type="button"
                        variant="outlineLight"
                        size="sm"
                        icon={RotateCcw}
                        onClick={handleReset}
                      >
                        Build another
                      </GlowButton>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative mt-3 overflow-hidden rounded-[1.75rem] bg-espresso p-5 text-cream shadow-pill-dark sm:p-6">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-berry/35 blur-3xl"
                  />
                  <div aria-hidden="true" className="noise-overlay absolute inset-0 opacity-[0.07]" />
                  <div className="relative">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <p className="eyebrow text-berry-300">Ready when you are</p>
                        <p className="mt-2 max-w-xs text-xs leading-relaxed text-cream/55">
                          {ready
                            ? summary
                            : 'Choose a category, flavour and ice level to unlock your pour.'}
                        </p>
                      </div>
                      <p className="font-serif text-4xl leading-none text-cream">
                        {formatPrice(price)}
                      </p>
                    </div>
                    {user ? <GlowButton
                      type="button"
                      variant="berry"
                      size="lg"
                      iconRight={ready ? ArrowRight : undefined}
                      className="mt-5 w-full"
                      onClick={handleConfirm}
                      disabled={!ready || confirming}
                      aria-busy={confirming || undefined}
                    >
                      {confirming ? 'Pouring & saving…' : 'Confirm my pour'}
                    </GlowButton> : <GlowButton to="/#menu" className="mt-5 w-full">Browse the menu</GlowButton>}
                    {user ? <p className="mt-3 text-center text-[11px] leading-relaxed text-cream/45">
                      Confirming saves the pour to your orders and unlocks one scratch card.
                    </p> : <p className="mt-3 text-sm">Local preview only. No order will be placed.</p>}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <ScratchCard
        open={scratchOpen}
        onClose={closeScratch}
        onReveal={handleScratchReveal}
        discountCode={brand.discountCode}
        discountPercent={brand.discountPercent}
      />
    </>
  );
}
