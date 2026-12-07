import {useEffect, useLayoutEffect, useRef, useState, type RefObject} from 'react';
import {WELCOME_EXIT} from './use-welcome';
import './first-open-screen.css';

export function FirstOpenScreen({continueToHero, leaving, destination}: {continueToHero: () => void; leaving: boolean; destination: RefObject<HTMLElement | null>}) {
  const screen = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(() => document.hidden);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);


  useLayoutEffect(() => {
    if (!leaving || !screen.current || !destination.current) return;
    const root = screen.current;
    const hero = destination.current;
    const mark = root.querySelector<SVGSVGElement>('.first-open-logo')!;
    const name = root.querySelector<HTMLElement>('.first-open-wordmark')!;
    const brand = hero.querySelector<HTMLElement>('.intro-logo')!;
    const targetMark = brand.querySelector('img')!.getBoundingClientRect();
    const targetName = brand.querySelector('span')!;
    const animations: Animation[] = [];
    const options = {duration: WELCOME_EXIT, easing: 'cubic-bezier(.65, 0, .25, 1)', fill: 'both' as const};
    // Finish assembly when Skip is pressed early; only the finished identity travels.
    root.querySelectorAll<HTMLElement>('.logo-board, .logo-note, .logo-note-details, .first-open-wordmark').forEach(node => {
      for (const animation of node.getAnimations()) animation.finish();
    });
    const from = mark.getBoundingClientRect();
    // The animated SVG has breathing room around the same 80 x 80 brand viewBox.
    const scale = targetMark.width * 1.8 / from.width;
    const x = targetMark.x - targetMark.width * .4 - from.x;
    const y = targetMark.y - targetMark.height * .15 - from.y;
    animations.push(mark.animate([{transform:'none'}, {transform:`translate(${x}px, ${y}px) scale(${scale})`}], options));
    const nameFrom = name.getBoundingClientRect();
    const nameTo = targetName.getBoundingClientRect();
    const nameScale = parseFloat(getComputedStyle(targetName).fontSize) / parseFloat(getComputedStyle(name).fontSize);
    const nameY = nameTo.y + (nameTo.height - nameFrom.height * nameScale) / 2 - nameFrom.y;
    animations.push(name.animate([{transform:'none'}, {transform:`translate(${nameTo.x - nameFrom.x}px, ${nameY}px) scale(${nameTo.width / nameFrom.width}, ${nameScale})`}], options));
    brand.style.opacity = '0';
    animations.push(root.animate([{backgroundColor:getComputedStyle(root).getPropertyValue('--intro-paper').trim()}, {backgroundColor:'transparent'}], options));
    const skip = root.querySelector<HTMLElement>('.first-open-skip')!;
    animations.push(skip.animate([{opacity:1},{opacity:0}], {duration:160,fill:'both'}));
    // A complete page is already laid out and its images are being prepared.
    // Reveal its composition together, with no second entrance after the logo lands.
    for (const element of hero.querySelectorAll<HTMLElement>('.intro-backdrop, .intro-masthead-meta, .appearance-toggle, .intro-stage, .intro-bottom')) {
      animations.push(element.animate([{opacity:0}, {opacity:0,offset:element.classList.contains('intro-stage') ? .6 : .15}, {opacity:1}], options));
    }
    const cancel = () => { root.style.visibility = 'hidden'; animations.forEach(animation => animation.cancel()); brand.style.removeProperty('opacity'); };
    window.addEventListener('resize', cancel, {once:true});
    window.addEventListener('wheel', cancel, {once:true,passive:true});
    window.addEventListener('touchstart', cancel, {once:true,passive:true});
    return () => {
      cancel();
      window.removeEventListener('resize', cancel);
      window.removeEventListener('wheel', cancel);
      window.removeEventListener('touchstart', cancel);
    };
  }, [leaving, destination]);

  return <div ref={screen} className={`first-open-screen${leaving ? ' first-open-leaving' : ''}`} data-paused={hidden || leaving} aria-hidden={leaving || undefined} inert={leaving}>
    <button className="first-open-skip" type="button" onClick={continueToHero}>Skip intro<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></button>
    <main className="first-open-content" aria-label="Welcome to CommunIT">
      <h1 className="sr-only">Tech events</h1>
      <a className="first-open-brand" href="/" aria-label="CommunIT">
        <svg className="first-open-logo" viewBox="-32 -12 144 104" aria-hidden="true" focusable="false">
          <g transform="translate(0 8)">
            <g className="logo-board">
              <rect x="0" y="1" width="80" height="62" rx="10" fill="#254bd6"/>
              <rect x="7.5" y="8" width="65" height="48" rx="3.5" fill="#254bd6"/>
            </g>
            <g className="logo-note logo-note-first">
              <rect x="17.6" y="18.5" width="21" height="27" rx="1.4" fill="#ffffff"/>
              <g className="logo-note-details">
                <circle cx="28" cy="23" r="2" fill="#edf2ff"/>
                <path d="M22 32h12m-12 5h9" stroke="#254bd6" strokeWidth="1.8" strokeLinecap="round"/>
              </g>
            </g>
            <g className="logo-note logo-note-second"><rect x="46.4" y="29" width="17" height="16" rx="1.4" fill="#edf2ff"/></g>
          </g>
        </svg>
        <span className="first-open-wordmark">Commun<strong>IT</strong></span>
      </a>
    </main>
  </div>;
}
