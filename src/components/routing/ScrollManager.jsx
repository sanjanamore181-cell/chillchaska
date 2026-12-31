import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

function scrollToTarget(id, reduceMotion) {
  const target = document.getElementById(id);
  if (!target) return false;
  target.scrollIntoView({
    behavior: reduceMotion ? 'auto' : 'smooth',
    block: 'start',
  });
  return true;
}

export default function ScrollManager() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return undefined;
    }

    const id = decodeURIComponent(hash.slice(1));
    let timer;

    const frame = window.requestAnimationFrame(() => {
      if (scrollToTarget(id, reduceMotion)) return;
      timer = window.setTimeout(() => scrollToTarget(id, reduceMotion), 140);
    });

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [pathname, hash, key]);

  return null;
}
