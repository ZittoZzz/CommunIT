import {useCallback, useEffect, useRef, useState} from 'react';

const welcomeKey = 'communit:welcome:v2';
export const WELCOME_DURATION = 2200;
export const WELCOME_EXIT = 800;
function hasWelcomed() {
  try { return sessionStorage.getItem(welcomeKey) === 'seen'; } catch { return false; }
}

export function useWelcome(eligible: boolean) {
  const [phase, setPhase] = useState<'welcome' | 'leaving' | 'done'>(() => eligible && !hasWelcomed() ? 'welcome' : 'done');
  const remaining = useRef(WELCOME_DURATION);
  const continueToHero = useCallback(() => {
    try { sessionStorage.setItem(welcomeKey, 'seen'); } catch { /* Works in memory when storage is blocked. */ }
    setPhase(current => current === 'welcome' ? (matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches ? 'done' : 'leaving') : current);
  }, []);

  useEffect(() => {
    if (phase !== 'welcome') return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let started: number | null = null;
    const pause = () => {
      clearTimeout(timer);
      if (started !== null) remaining.current = Math.max(0, remaining.current - (performance.now() - started));
      started = null;
    };
    const resume = () => {
      pause();
      if (document.hidden) return;
      started = performance.now();
      timer = setTimeout(continueToHero, remaining.current);
    };
    resume();
    document.addEventListener('visibilitychange', resume);
    return () => { pause(); document.removeEventListener('visibilitychange', resume); };
  }, [phase, continueToHero]);

  useEffect(() => {
    if (phase !== 'leaving') return;
    const finish = () => setPhase('done');
    const timer = setTimeout(finish, WELCOME_EXIT);
    const reduced = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
    const changed = () => {if (reduced.matches || document.hidden) finish();};
    reduced.addEventListener('change', changed);
    document.addEventListener('visibilitychange', changed);
    return () => {clearTimeout(timer); reduced.removeEventListener('change', changed); document.removeEventListener('visibilitychange', changed);};
  }, [phase]);
  return {phase, continueToHero};
}
