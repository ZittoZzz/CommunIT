import {useCallback, useEffect, useRef} from 'react';
import {flushSync} from 'react-dom';
import './event-opening.css';

// Event and course controllers share the root snapshot. Cleanup from one must
// never remove the other's active styles (both receive browser history events).
let snapshotOwner: object | null = null;

// Native snapshots precede the DOM commit; focus, scroll and history commit together,
// without waiting for the arrival animation. Unsupported browsers commit immediately.
export function useEventTransition(enabled: boolean) {
  const owner = useRef({});
  const active = useRef<Animation | null>(null);
  const transition = useRef<ViewTransition | null>(null);
  const generation = useRef(0);
  const stop = useCallback(() => {
    active.current?.cancel();
    active.current = null;
    transition.current?.skipTransition();
    transition.current = null;
    if (snapshotOwner === owner.current) {
      snapshotOwner = null;
      delete document.documentElement.dataset.eventTransition;
    }
  }, []);

  useEffect(() => {
    const quiet = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
    const visibility = () => { if (document.hidden) stop(); };
    const preference = () => { if (quiet.matches) stop(); };
    quiet.addEventListener('change', preference);
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('resize', stop);
    window.addEventListener('wheel', stop, {passive: true});
    window.addEventListener('touchmove', stop, {passive: true});
    return () => {
      ++generation.current;
      stop();
      quiet.removeEventListener('change', preference);
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('resize', stop);
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchmove', stop);
    };
  }, [stop]);

  return useCallback((change: () => void, direction: 'open' | 'back' | null) => {
    const request = ++generation.current;
    stop();
    if (!enabled || !direction) {
      change();
      return;
    }
    let committed = false;
    const from = window.location.href;
    const commit = () => {
      // skipTransition still invokes its update callback. A newer navigation or
      // unmount owns the page, so an older deferred callback must become a no-op.
      if (committed || request !== generation.current) return;
      // Auxiliary pages share this mounted controller but own their own history.
      // A navigation during snapshot capture must not be replaced by this event.
      if (window.location.href !== from) { stop(); return; }
      committed = true;
      flushSync(change);
    };
    const quiet = () => document.hidden || matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches;
    const fallback = () => {
      commit();
      if (request !== generation.current || quiet()) return;
      const target = document.querySelector<HTMLElement>(direction === 'back' ? '.intro-board' : '.explore-detail');
      if (!target || typeof target.animate !== 'function') return;
      const animation = target.animate([{opacity: .72}, {opacity: 1}], {
        duration: direction === 'back' ? 120 : 160,
        easing: 'ease-out',
      });
      active.current = animation;
      void animation.finished.catch(() => {}).then(() => {
        if (active.current === animation) active.current = null;
      });
    };
    // Opening and returning use the same stationary crossfade. Keep the theme
    // transition independent, with no image/network/font wait in either direction.
    const root = document.documentElement;
    if (quiet() || root.dataset.themeTransition || typeof document.startViewTransition !== 'function') {
      fallback();
      return;
    }
    snapshotOwner = owner.current;
    root.dataset.eventTransition = direction;
    try {
      const opening = document.startViewTransition(commit);
      transition.current = opening;
      // Skipped snapshots still commit navigation; handle all rejection paths.
      void opening.ready.catch(() => {});
      void opening.updateCallbackDone.catch(() => {});
      void opening.finished.catch(() => {}).then(() => {
        if (transition.current !== opening) return;
        transition.current = null;
        if (snapshotOwner === owner.current) {
          snapshotOwner = null;
          delete root.dataset.eventTransition;
        }
      });
    } catch {
      if (snapshotOwner === owner.current) {
        snapshotOwner = null;
        delete root.dataset.eventTransition;
      }
      fallback();
    }
  }, [enabled, stop]);
}
