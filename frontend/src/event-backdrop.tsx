import {useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject} from 'react';
import {cachedEventPalette, FALLBACK_EVENT_PALETTE, loadEventPalette, type EventPalette} from './event-palette';

const painting = '/brand/event-placeholder-painting.webp';

/** Decoration follows the current poster; it never changes the organizer artwork. */
export function EventBackdrop({imageUrl, host}: {imageUrl: string | null; host: RefObject<HTMLDivElement | null>}) {
  const layer = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const source = failed ? painting : imageUrl || painting;
  const [sample, setSample] = useState<{source: string; colors: EventPalette} | null>(() => {
    if (matchMedia('(forced-colors: active)').matches) return null;
    const colors = cachedEventPalette(source);
    return colors ? {source, colors} : null;
  });
  const colors = sample?.source === source ? sample.colors : null;

  useEffect(() => {
    const forced = matchMedia('(forced-colors: active)');
    let controller: AbortController | undefined;
    const update = () => {
      controller?.abort();
      if (forced.matches) return;
      const request = new AbortController();
      controller = request;
      void loadEventPalette(source, request.signal).then(palette => {
        if (palette && !request.signal.aborted) setSample(current =>
          current?.source === source && current.colors === palette ? current : {source, colors: palette});
      });
    };
    update();
    forced.addEventListener('change', update);
    return () => {controller?.abort(); forced.removeEventListener('change', update);};
  }, [source]);

  useLayoutEffect(() => {
    // A child's layout effect runs before the parent's ref is attached on a
    // cached first render. The mounted decoration already has that same parent.
    const board = host.current ?? layer.current?.parentElement;
    const backdrop = layer.current;
    const readingPaper = paper.current;
    const heading = board?.querySelector('.event-reading-heading');
    const bareFacts = board?.querySelector('.paper.event-reading .event-reading-essentials');
    const content = board?.querySelector('.event-reading-content');
    const footer = board?.querySelector('.warm-footer');
    if (!board || !backdrop || !readingPaper || !heading || !content || !footer) return;
    const setPixels = (element: HTMLElement, name: string, value: number) => {
      const next = `${value}px`;
      if (element.style.getPropertyValue(name) !== next) element.style.setProperty(name, next);
    };
    const measure = () => {
      // Read every bound before changing styles: these variables only position
      // decoration, so interleaved writes would force redundant layout work.
      // Desktop renders #root at 90%. Rectangle values are viewport pixels;
      // the variables are CSS pixels inside that scaled root.
      const bounds = board.getBoundingClientRect();
      const scale = bounds.width / board.offsetWidth || 1;
      const fromTop = (viewportY: number) => (viewportY - bounds.top) / scale;
      const headingBottom = heading.getBoundingClientRect().bottom;
      const contentTop = content.getBoundingClientRect().top;
      const footerTop = footer.getBoundingClientRect().top;
      // Bare event facts share the heading's light text. Keep their entire
      // reading area on the dark palette, including wrapped or expanded content.
      const lightTextBottom = Math.max(headingBottom, bareFacts?.getBoundingClientRect().bottom ?? headingBottom);
      const hold = Math.ceil(fromTop(lightTextBottom) + 12);
      const end = Math.max(hold + 120, Math.ceil(window.innerHeight / scale));
      setPixels(backdrop, '--event-color-hold', hold);
      setPixels(backdrop, '--event-color-end', end);
      // Keep these inherited properties on the decoration, not the whole page.
      setPixels(readingPaper, '--event-reading-top', Math.ceil(fromTop(contentTop) - 20));
      setPixels(readingPaper, '--event-reading-bottom', Math.ceil(fromTop(bounds.bottom) - fromTop(footerTop) + 32));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(board);
    observer.observe(heading);
    if (bareFacts) observer.observe(bareFacts);
    const hero = board.querySelector('.event-reading-layout');
    if (hero) observer.observe(hero);
    const masthead = board.querySelector('.warm-masthead');
    if (masthead) observer.observe(masthead);
    observer.observe(footer);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect(); window.removeEventListener('resize', measure);
    };
  }, [host]);

  const tones = colors || FALLBACK_EVENT_PALETTE;
  const style = {'--event-tone-one': tones[0], '--event-tone-two': tones[1], '--event-tone-three': tones[2]} as CSSProperties;
  return <><div ref={layer} className="event-color-backdrop" aria-hidden="true" data-sampled={colors ? '' : undefined} style={style}>
    <div className="event-color-gradient"/>
    {/* A blurred color field still works when a remote host denies canvas sampling. */}
    <img src={source} alt="" referrerPolicy="no-referrer" decoding="async" onError={() => setFailed(true)}/>
  </div><div ref={paper} className="event-reading-paper" aria-hidden="true"/></>;
}
