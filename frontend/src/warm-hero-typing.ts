import {useEffect, useRef, useState, type RefObject} from 'react';

export const heroTypedPhrase = 'Find your next\ncommunity';
export const heroTypedFinal = 'Find your next\ncommunIT';
const steps: {at: number; text: string; phase: string}[] = [{at: 0, text: '', phase: 'typing'}];
let at = 300;
for (let length = 1; length <= heroTypedPhrase.length; length++) {
  steps.push({at, text: heroTypedPhrase.slice(0, length), phase: 'typing'});
  at += 70;
}
steps.push({at, text: heroTypedPhrase, phase: 'holding'});
at += 1000;
for (let count = 1; count <= 3; count++) {
  steps.push({at, text: heroTypedPhrase.slice(0, -count), phase: 'deleting'});
  at += 110;
}
for (let length = 1; length <= 2; length++) {
  steps.push({at, text: heroTypedPhrase.slice(0, -3) + 'IT'.slice(0, length), phase: length === 2 ? 'complete' : 'replacing'});
  at += 150;
}
const finalStep = steps[steps.length - 1];
const stepAt = (elapsed: number) => steps.reduce((current, step) => step.at <= elapsed ? step : current, steps[0]);

/** One character per tick; delayed callbacks extend the sequence instead of skipping text. */
export function useHeroTyping(progress: RefObject<number>, paused: boolean, suspended = false) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [snapshot, setSnapshot] = useState(() =>
    matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches || (paused && progress.current === 0)
      ? {...finalStep, phase: 'static'} : stepAt(progress.current));
  useEffect(() => {
    const node = heading.current;
    if (!node) return;
    const quiet = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
    let visible = false, timer = 0, started = 0, nextAt = 0;
    const stop = () => {
      if (timer) {
        // Preserve a partial delay on suspension, without jumping past the pending letter.
        progress.current = Math.min(nextAt, progress.current + performance.now() - started);
        clearTimeout(timer);
        timer = 0;
      }
    };
    const sync = () => {
      stop();
      if (quiet.matches) {
        progress.current = finalStep.at;
        setSnapshot({...finalStep, phase: 'static'});
        return;
      }
      const current = stepAt(progress.current);
      setSnapshot(paused && progress.current === 0 ? {...finalStep, phase: 'static'} : current);
      const next = steps.find(step => step.at > progress.current);
      if (paused || suspended || !visible || document.hidden || !next) return;
      started = performance.now();
      nextAt = next.at;
      timer = window.setTimeout(() => {
        progress.current = next.at;
        timer = 0;
        sync();
      }, Math.max(1, next.at - progress.current));
    };
    const observer = new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; sync();});
    observer.observe(node);
    quiet.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      stop(); observer.disconnect();
      quiet.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [paused, progress, suspended]);
  return {heading, ...snapshot};
}
