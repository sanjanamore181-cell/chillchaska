import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Check, Copy, Sparkles, X } from 'lucide-react';
import GlowButton from './ui/GlowButton.jsx';

const MESSAGES = [
  {
    lang: 'English',
    text: 'You make our counter feel like home. Here is 10% off — come back soon.',
  },
  {
    lang: 'English',
    text: 'A little thank-you for the big chaska. Your next pour is 10% lighter.',
  },
  {
    lang: 'हिन्दी',
    text: 'आपकी चास्का हमेशा बनी रहे! अगली ड्रिंक पर 10% छूट।',
  },
  {
    lang: 'हिन्दी',
    text: 'इस ठंडक में थोड़ी मिठास हमारी तरफ़ से — अगली बार 10% कम।',
  },
  {
    lang: 'मराठी',
    text: 'तुमच्या भेटीने काउंटर गच्च भरतो! पुढच्या ड्रिंकवर 10% सूट.',
  },
  {
    lang: 'मराठी',
    text: 'थोडीशी गोडाई आमच्याकडून — पुढील ऑर्डरवर 10% सूट.',
  },
];

function pickMessage() {
  return MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function paintFoil(canvas) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(rect.width * dpr));
  const h = Math.max(1, Math.round(rect.height * dpr));
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, w, h);

  const base = ctx.createLinearGradient(0, 0, w, h);
  base.addColorStop(0, '#B23B58');
  base.addColorStop(0.45, '#8B243C');
  base.addColorStop(1, '#6E1B30');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-0.35);
  for (let i = -4; i <= 4; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(244, 239, 230, 0.07)' : 'rgba(244, 239, 230, 0.03)';
    ctx.fillRect(-w, i * h * 0.16, w * 2, h * 0.07);
  }
  ctx.restore();

  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 140; i += 1) {
    ctx.fillStyle = `rgba(244, 239, 230, ${(0.12 + rand() * 0.3).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(rand() * w, rand() * h, (0.6 + rand() * 1.6) * dpr, 0, Math.PI * 2);
    ctx.fill();
  }

  const pad = 10 * dpr;
  ctx.strokeStyle = 'rgba(244, 239, 230, 0.35)';
  ctx.lineWidth = Math.max(1, 1.5 * dpr);
  ctx.setLineDash([6 * dpr, 7 * dpr]);
  roundRect(ctx, pad, pad, w - pad * 2, h - pad * 2, 16 * dpr);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const titleSize = Math.max(22, Math.min(w * 0.115, h * 0.25));
  ctx.fillStyle = '#F4EFE6';
  ctx.font = `italic 400 ${Math.round(titleSize)}px 'Instrument Serif', 'Playfair Display', Georgia, serif`;
  ctx.fillText('Scratch here', w / 2, h / 2 - titleSize * 0.14);

  const subSize = Math.max(9, Math.min(w * 0.034, h * 0.08));
  ctx.fillStyle = 'rgba(244, 239, 230, 0.72)';
  ctx.font = `700 ${Math.round(subSize)}px Manrope, Arial, sans-serif`;
  ctx.fillText('R U B   T O   R E V E A L', w / 2, h / 2 + titleSize * 0.62);

  const spark = (cx, cy, size) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(244, 239, 230, 0.85)';
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const angle = (i * Math.PI) / 4;
      const radius = i % 2 === 0 ? size : size * 0.28;
      const px = Math.cos(angle) * radius;
      const py = Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  spark(w * 0.2, h * 0.3, 7 * dpr);
  spark(w * 0.8, h * 0.68, 9 * dpr);
  spark(w * 0.76, h * 0.26, 5 * dpr);
  spark(w * 0.24, h * 0.72, 5 * dpr);
}

function scratchLine(canvas, from, to) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const kx = canvas.width / rect.width;
  const ky = canvas.height / rect.height;
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(26, rect.width * 0.085) * kx;
  ctx.beginPath();
  ctx.moveTo(from.x * kx, from.y * ky);
  ctx.lineTo((to.x + 0.001) * kx, (to.y + 0.001) * ky);
  ctx.stroke();
  ctx.restore();
}

function scratchedRatio(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx || !canvas.width || !canvas.height) return 0;
  try {
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const step = Math.max(8, Math.floor(Math.min(canvas.width, canvas.height) / 26)) * 4;
    let total = 0;
    let clear = 0;
    for (let i = 3; i < data.length; i += step) {
      total += 1;
      if (data[i] < 40) clear += 1;
    }
    return total ? clear / total : 0;
  } catch {
    return 0;
  }
}

function burstConfetti(timers) {
  const colors = ['#9E2A45', '#F4EFE6', '#E090A4', '#F1C5CF', '#2E3D2B', '#C9A46B'];
  confetti({
    particleCount: 90,
    spread: 72,
    startVelocity: 42,
    origin: { y: 0.58 },
    colors,
    scalar: 0.9,
    ticks: 220,
  });
  timers.push(
    window.setTimeout(() => {
      confetti({
        particleCount: 55,
        spread: 110,
        startVelocity: 28,
        origin: { y: 0.52 },
        colors,
        scalar: 0.75,
        ticks: 160,
      });
    }, 180),
  );
}

export default function ScratchCard({
  open = false,
  onClose,
  onReveal,
  discountCode = 'CHILL10',
  discountPercent = 10,
}) {
  const [message, setMessage] = useState(pickMessage);
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const reduceMotion = useReducedMotion();
  const canvasRef = useRef(null);
  const revealRef = useRef(false);
  const drawingRef = useRef(false);
  const lastRef = useRef(null);
  const lastCheckRef = useRef(0);
  const timerRef = useRef(null);
  const confettiTimersRef = useRef([]);
  const messageRef = useRef(message);
  const onRevealRef = useRef(onReveal);

  messageRef.current = message;
  onRevealRef.current = onReveal;

  const reveal = useCallback(() => {
    if (revealRef.current) return;
    revealRef.current = true;
    drawingRef.current = false;
    setRevealed(true);
    if (!reduceMotion) burstConfetti(confettiTimersRef.current);
    if (typeof onRevealRef.current === 'function') onRevealRef.current(messageRef.current);
  }, [reduceMotion]);

  useEffect(() => {
    if (!open) return;
    revealRef.current = false;
    drawingRef.current = false;
    lastRef.current = null;
    lastCheckRef.current = 0;
    confettiTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    confettiTimersRef.current = [];
    setRevealed(false);
    setCopied(false);
    setMessage(pickMessage());
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  useEffect(
    () => () => {
      window.clearTimeout(timerRef.current);
      confettiTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

  useEffect(() => {
    if (!open || revealed) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const paint = () => paintFoil(canvas);
    const frame = window.requestAnimationFrame(() => {
      paint();
      if (document.fonts?.ready) {
        document.fonts.ready.then(paint).catch(() => {});
      }
    });
    let resizeTimer;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(paint, 160);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    };
  }, [open, revealed, message]);

  const handlePointerDown = (event) => {
    if (revealRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    event.preventDefault();
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      /* pointer capture is best-effort */
    }
    drawingRef.current = true;
    const rect = canvas.getBoundingClientRect();
    const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    lastRef.current = point;
    scratchLine(canvas, point, point);
  };

  const handlePointerMove = (event) => {
    if (!drawingRef.current || revealRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    if (lastRef.current) scratchLine(canvas, lastRef.current, point);
    lastRef.current = point;
    const now = performance.now();
    if (now - lastCheckRef.current > 140) {
      lastCheckRef.current = now;
      if (scratchedRatio(canvas) >= 0.5) reveal();
    }
  };

  const handlePointerUp = (event) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastRef.current = null;
    const canvas = canvasRef.current;
    if (canvas) {
      try {
        canvas.releasePointerCapture(event.pointerId);
      } catch {
        /* ignore */
      }
      if (!revealRef.current && scratchedRatio(canvas) >= 0.5) reveal();
    }
  };

  const handleCopy = () => {
    window.clearTimeout(timerRef.current);
    const done = () => {
      setCopied(true);
      timerRef.current = window.setTimeout(() => setCopied(false), 1800);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(discountCode)
        .then(done)
        .catch(() => {});
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="scratch-overlay"
          className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto p-4 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.button
            type="button"
            aria-label="Close scratch card"
            onClick={() => onClose?.()}
            className="fixed inset-0 cursor-default bg-espresso/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="scratch-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative my-auto w-full max-w-md overflow-hidden rounded-[2rem] border border-white/60 bg-cream p-5 text-espresso shadow-editorial sm:p-7"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-berry-100/90 blur-3xl"
            />

            <button
              type="button"
              onClick={() => onClose?.()}
              aria-label="Close scratch card"
              className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full border border-espresso/10 bg-white/60 text-espresso/60 transition hover:bg-espresso hover:text-cream"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="relative">
              <p className="eyebrow eyebrow-line text-berry">Scratch &amp; sip</p>
              <h2
                id="scratch-title"
                className="mt-3 font-serif text-[2rem] leading-[0.95] tracking-[-0.02em] text-espresso sm:text-[2.3rem]"
              >
                A little reward, <em className="italic text-berry">on us.</em>
              </h2>
              <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-espresso/55">
                Thanks for pouring with us. Scratch the foil for a note from the counter and a code
                for your next visit.
              </p>

              <div className="relative mt-5 h-52 overflow-hidden rounded-[1.5rem] bg-berry text-cream shadow-pill-berry sm:h-56">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(244,239,230,0.22),transparent_55%),radial-gradient(circle_at_90%_100%,rgba(26,20,18,0.4),transparent_60%)]"
                />
                <div aria-hidden="true" className="noise-overlay absolute inset-0 opacity-[0.08]" />
                <div className="relative flex h-full flex-col justify-between gap-3 p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center rounded-full border border-cream/25 bg-espresso/20 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-cream/90 backdrop-blur">
                      {message.lang}
                    </span>
                    <Sparkles className="h-4 w-4 text-cream/80" aria-hidden="true" />
                  </div>
                  <p className="font-serif text-[1.35rem] leading-[1.12] text-cream sm:text-[1.6rem]">
                    {message.text}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <span className="rounded-full border border-dashed border-cream/45 bg-espresso/25 px-4 py-1 font-serif text-2xl tracking-[0.08em] text-cream">
                      {discountCode}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-cream/80">
                      {discountPercent}% off your next pour
                    </span>
                  </div>
                </div>

                <canvas
                  ref={canvasRef}
                  role="img"
                  aria-label="Scratch the foil to reveal your reward"
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                  className={`absolute inset-0 z-10 h-full w-full touch-none cursor-crosshair transition-opacity duration-500 ${
                    revealed ? 'pointer-events-none opacity-0' : 'opacity-100'
                  }`}
                />
              </div>

              <p role="status" className="sr-only">
                {revealed ? `${message.lang}: ${message.text} Code ${discountCode}.` : ''}
              </p>

              {revealed ? (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-espresso/10 bg-white/70 px-4 py-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-espresso/45">
                      Your code
                    </p>
                    <p className="font-serif text-2xl tracking-[0.08em] text-espresso">{discountCode}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-2 rounded-full bg-espresso px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-moss"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {copied ? 'Copied' : 'Copy code'}
                  </button>
                </div>
              ) : (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-espresso/50">
                    Rub the foil with your finger or mouse. Halfway and it reveals itself.
                  </p>
                  <GlowButton type="button" variant="secondary" size="sm" icon={Sparkles} onClick={reveal}>
                    Reveal instantly
                  </GlowButton>
                </div>
              )}

              <div className="mt-5 flex items-center justify-between gap-3">
                <p className="text-[11px] leading-relaxed text-espresso/40">
                  {revealed ? 'Saved to your rewards.' : 'One scratch per order.'}
                </p>
                {revealed ? (
                  <GlowButton type="button" variant="primary" size="sm" onClick={() => onClose?.()}>
                    Keep sipping
                  </GlowButton>
                ) : (
                  <button
                    type="button"
                    onClick={() => onClose?.()}
                    className="text-[11px] font-bold uppercase tracking-[0.2em] text-espresso/45 underline-offset-4 transition hover:text-espresso hover:underline"
                  >
                    Maybe later
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
