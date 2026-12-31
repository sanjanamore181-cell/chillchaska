import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowUpRight, Clock, ReceiptText, RotateCcw } from 'lucide-react';
import { GlassArt } from '../components/DrinkArt.jsx';
import GlowButton from '../components/ui/GlowButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  categoryById,
  flavorById,
  formatPrice,
  glassById,
  iceById,
  liquidPalette,
  toppingById,
} from '../lib/drinks.js';
import { fetchOrders } from '../lib/orders.js';

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

function normalizeOrder(order) {
  const details = order.details && typeof order.details === 'object' ? order.details : {};
  let toppings = [];
  const rawToppings = order.toppings ?? details.toppings;
  if (Array.isArray(rawToppings)) {
    toppings = rawToppings;
  } else if (typeof rawToppings === 'string' && rawToppings.trim()) {
    try {
      const parsed = JSON.parse(rawToppings);
      if (Array.isArray(parsed)) toppings = parsed;
    } catch {
      toppings = rawToppings.split(',').map((item) => item.trim());
    }
  }
  const price = Number(order.price ?? details.price ?? 0);
  const createdAt = order.created_at ?? order.createdAt ?? null;
  return {
    id: String(order.id ?? createdAt ?? Math.random().toString(36).slice(2)),
    glass: order.glass ?? details.glass ?? null,
    category: order.category ?? details.category ?? null,
    flavor: order.flavor ?? details.flavor ?? null,
    ice: order.ice_level ?? order.ice ?? details.ice ?? null,
    toppings: toppings.filter((item) => typeof item === 'string'),
    summary: typeof details.summary === 'string' ? details.summary : '',
    price: Number.isFinite(price) ? price : 0,
    status: typeof order.status === 'string' ? order.status : 'confirmed',
    createdAt,
  };
}

function orderTitle(order) {
  const flavorLabel = flavorById[order.flavor]?.label;
  const categoryLabel = categoryById[order.category]?.label;
  if (flavorLabel && categoryLabel) return `${flavorLabel} ${categoryLabel}`;
  if (categoryLabel) return categoryLabel;
  if (order.summary) {
    const first = order.summary.split('·')[0].trim();
    if (first) return first;
  }
  return 'Custom pour';
}

function orderArt(order) {
  const palette = liquidPalette(order.category, order.flavor);
  return {
    top: palette.top,
    bottom: palette.bottom,
    accent: flavorById[order.flavor]?.liquid?.glow ?? '#F1C5CF',
    foam: order.category === 'milkshake' || order.toppings.includes('cream'),
    berry: order.toppings.includes('berry') || order.flavor === 'strawberry',
    mint: order.toppings.includes('mint') || order.category === 'mojito',
    lime: order.category === 'mojito',
    lemon: order.flavor === 'lemon',
    matcha: order.flavor === 'matcha',
    boba: order.toppings.includes('boba'),
    ice: true,
  };
}

function orderTags(order) {
  const tags = [];
  if (order.glass && glassById[order.glass]) tags.push(glassById[order.glass].label);
  if (order.ice && iceById[order.ice]) tags.push(iceById[order.ice].label);
  order.toppings.forEach((id) => {
    if (toppingById[id]) tags.push(toppingById[id].label);
  });
  return tags;
}

function formatDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return dateFormatter.format(date);
}

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const fullName = user?.user_metadata?.full_name;
  const name =
    (typeof fullName === 'string' && fullName.trim()) || user?.email?.split('@')[0] || 'there';

  useEffect(() => {
    if (!user?.id) {
      setOrders([]);
      setLoading(false);
      return undefined;
    }
    let active = true;
    setLoading(true);
    setError('');
    fetchOrders(user.id).then(({ data, error: fetchError }) => {
      if (!active) return;
      setOrders((data || []).map(normalizeOrder));
      if (fetchError) setError(fetchError.message || 'Could not load your orders right now.');
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [user?.id, reloadKey]);

  return (
    <section className="relative isolate overflow-hidden bg-cream pb-20 pt-28 text-espresso sm:pt-32 lg:pb-24 lg:pt-32">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-32 top-10 h-[28rem] w-[28rem] rounded-full bg-berry-100/70 blur-[130px]" />
        <div className="absolute -right-24 top-1/3 h-[26rem] w-[26rem] rounded-full bg-moss-100/80 blur-[130px]" />
        <div className="noise-overlay absolute inset-0" />
      </div>

      <div className="container-ed">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="eyebrow eyebrow-line text-berry">Your orders</span>
            <h1 className="mt-4 font-serif text-[clamp(2.8rem,6vw,5rem)] leading-[0.9] tracking-[-0.025em]">
              Your <em className="italic text-berry">pours.</em>
            </h1>
            <p className="mt-4 max-w-lg text-pretty text-sm leading-relaxed text-espresso/60 sm:text-[15px]">
              Hey {name} — every custom pour you confirm lands here with its price and recipe.
              Rebuild any of them in the 3D atelier whenever the chaska strikes.
            </p>
          </div>
          <div className="flex items-center gap-3 lg:pb-1.5">
            <GlowButton to="/customize" variant="berry" size="lg" iconRight={ArrowUpRight}>
              Build another pour
            </GlowButton>
          </div>
        </div>

        {loading ? (
          <div className="mt-10 space-y-4">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                aria-hidden="true"
                className="flex animate-pulse flex-col gap-5 rounded-[1.75rem] border border-espresso/10 bg-white/50 p-5 sm:flex-row sm:items-center"
              >
                <div className="h-28 w-full shrink-0 rounded-[1.25rem] bg-cream-200 sm:w-28" />
                <div className="flex-1 space-y-3">
                  <div className="h-5 w-1/3 rounded-full bg-cream-200" />
                  <div className="h-3.5 w-2/3 rounded-full bg-cream-200/80" />
                  <div className="h-3 w-1/4 rounded-full bg-cream-200/70" />
                </div>
                <div className="h-8 w-20 rounded-full bg-cream-200" />
              </div>
            ))}
            <p className="sr-only" role="status">
              Loading your orders…
            </p>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="mt-10 flex flex-col items-start gap-4 rounded-[1.75rem] border border-red-500/25 bg-red-50 p-6 text-red-700 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-serif text-2xl leading-none text-red-800">
                  We dropped that tray.
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-red-700/80">{error}</p>
              </div>
            </div>
            <GlowButton
              type="button"
              variant="primary"
              size="sm"
              icon={RotateCcw}
              onClick={() => setReloadKey((key) => key + 1)}
            >
              Try again
            </GlowButton>
          </div>
        ) : orders.length === 0 ? (
          <div className="relative mt-10 overflow-hidden rounded-[2.25rem] border border-espresso/10 bg-white/60 p-8 text-center shadow-soft backdrop-blur-sm sm:p-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-berry-100/80 blur-3xl"
            />
            <div aria-hidden="true" className="noise-overlay absolute inset-0" />
            <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-full bg-berry-100 text-berry">
              <ReceiptText className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="relative mt-5 font-serif text-4xl leading-none tracking-[-0.02em] sm:text-5xl">
              Nothing poured <em className="italic text-berry">yet.</em>
            </h2>
            <p className="relative mx-auto mt-4 max-w-md text-pretty text-sm leading-relaxed text-espresso/55 sm:text-[15px]">
              Your custom drinks, prices and scratch-card rewards will live here. Head to the 3D
              atelier and build your first pour.
            </p>
            <div className="relative mt-7 flex justify-center">
              <GlowButton to="/customize" variant="berry" size="lg" iconRight={ArrowUpRight}>
                Open the 3D atelier
              </GlowButton>
            </div>
          </div>
        ) : (
          <>
            <p className="mt-8 text-[10px] font-bold uppercase tracking-[0.24em] text-espresso/45">
              {orders.length} {orders.length === 1 ? 'pour' : 'pours'} saved
            </p>
            <div className="mt-4 space-y-4">
              {orders.map((order) => {
                const art = orderArt(order);
                const tags = orderTags(order);
                const date = formatDate(order.createdAt);
                const rebuildTo =
                  order.category || order.flavor
                    ? `/customize?${new URLSearchParams({
                        ...(order.category ? { category: order.category } : {}),
                        ...(order.flavor ? { flavor: order.flavor } : {}),
                        ...(order.glass ? { glass: order.glass } : {}),
                      }).toString()}`
                    : '/customize';

                return (
                  <article
                    key={order.id}
                    className="relative flex flex-col gap-5 rounded-[1.75rem] border border-espresso/10 bg-white/65 p-4 backdrop-blur-sm transition-colors duration-300 hover:border-espresso/25 sm:flex-row sm:items-center sm:p-5"
                  >
                    <div className="relative flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-[1.25rem] bg-gradient-to-b from-cream-50 to-[#E8DCC9] sm:h-28 sm:w-28">
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(158,42,69,0.16),transparent_65%)]"
                      />
                      <GlassArt {...art} className="relative h-[118%] w-auto drop-shadow-xl" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="font-serif text-[1.7rem] leading-none tracking-[-0.015em] text-espresso">
                          {orderTitle(order)}
                        </h2>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-moss-200 bg-moss-100 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-moss">
                          <span className="h-1.5 w-1.5 rounded-full bg-moss" aria-hidden="true" />
                          {order.status}
                        </span>
                      </div>

                      {order.summary ? (
                        <p className="mt-2 text-sm leading-relaxed text-espresso/60">
                          {order.summary}
                        </p>
                      ) : tags.length ? (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-espresso/10 bg-cream-100/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-espresso/60"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-espresso/45">
                        {date ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {date}
                          </span>
                        ) : null}
                        <span className="font-semibold uppercase tracking-[0.14em] text-espresso/35">
                          #{order.id.slice(0, 8)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-espresso/10 pt-4 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                      <p className="font-serif text-3xl leading-none text-espresso">
                        {formatPrice(order.price)}
                      </p>
                      <Link
                        to={rebuildTo}
                        className="inline-flex items-center gap-1.5 rounded-full border border-espresso/15 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-espresso transition hover:bg-espresso hover:text-cream"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Rebuild
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
