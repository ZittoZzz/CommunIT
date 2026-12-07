import {useEffect, useLayoutEffect, useRef, useState, type ReactNode} from 'react';
import {Icon, type BoardViewModel} from './App';
import {ExploreBoard} from './explore-board';
import {HeroShowcase} from './hero-showcase';
import {FirstOpenScreen} from './first-open-screen';
import {useWelcome} from './use-welcome';
import './intro-board.css';

const noEvents: BoardViewModel['filtered'] = [];

export function IntroBoard({showcase, opening, directoryFooter, directoryToolbar, mastheadNavigation, mastheadAction, ...board}: BoardViewModel & {showcase?: ReactNode; opening?: ReactNode; directoryFooter?: ReactNode; directoryToolbar?: ReactNode; mastheadNavigation?: ReactNode; mastheadAction?: ReactNode}) {
  const content = useRef<HTMLDivElement>(null);
  const directoryReveal = useRef<HTMLDivElement>(null);
  const revealArmed = useRef(true);
  const hero = useRef<HTMLElement>(null);
  const reading = board.reading;
  const welcomeEligible = !reading && !opening && new URLSearchParams(window.location.search).get('view') !== 'sources';
  const welcome = useWelcome(welcomeEligible);
  const firstOpening = welcome.phase === 'welcome' && welcomeEligible;
  const openingFocus = useRef<string | null>(null);
  const [startedScrolling, setStartedScrolling] = useState(() => window.scrollY > 48);

  useEffect(() => {
    const update = () => setStartedScrolling(window.scrollY > 48);
    window.addEventListener('scroll', update, {passive: true});
    update();
    return () => window.removeEventListener('scroll', update);
  }, []);

  useLayoutEffect(() => {
    if (!firstOpening && openingFocus.current) {
      document.querySelector<HTMLElement>(openingFocus.current)?.focus({preventScroll: true});
      openingFocus.current = null;
    }
  }, [firstOpening]);

  useEffect(() => {
    const element = content.current;
    const target = directoryReveal.current;
    if (reading) revealArmed.current = false;
    if (!element || !target || reading || firstOpening) return;
    const quiet = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
    let animation: Animation | undefined;
    const stop = () => { animation?.cancel(); animation = undefined; };
    const preference = () => { if (quiet.matches) stop(); };
    const visibility = () => { if (document.hidden) stop(); };
    // Observe the stationary container, so the entrance cannot retrigger itself.
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting && entry.boundingClientRect.top >= window.innerHeight - 1) {
          revealArmed.current = true;
          stop();
        } else if (entry.isIntersecting && revealArmed.current) {
          revealArmed.current = false;
          if (!quiet.matches && !document.hidden) {
            stop();
            animation = target.animate([{opacity: .35, transform: 'translateY(24px)'}, {opacity: 1, transform: 'translateY(0)'}], {duration: 650, easing: 'cubic-bezier(.16,1,.3,1)'});
          }
        }
      }
    }, {rootMargin: '0px 0px -1px 0px'});
    observer.observe(element);
    quiet.addEventListener('change', preference);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      observer.disconnect();
      stop();
      quiet.removeEventListener('change', preference);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [firstOpening, reading]);

  const openingScreen = <div className="intro-board" onFocusCapture={event => {
    const target = event.target as HTMLElement;
    openingFocus.current = target.closest('.first-open-brand') ? '.intro-masthead .intro-logo' : '#intro-title';
  }} onBlurCapture={event => {if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) openingFocus.current = null;}}><FirstOpenScreen leaving={welcome.phase === 'leaving'} destination={hero} continueToHero={() => {openingFocus.current = '#intro-title'; welcome.continueToHero();}}/></div>;

  return <div className={`intro-board${reading?' intro-is-reading':''}`}>
    {(firstOpening || welcome.phase === 'leaving') && welcomeEligible && openingScreen}
    <div className="intro-page" data-welcome={firstOpening || undefined} inert={firstOpening} aria-hidden={firstOpening || undefined}>
    {opening ?? <section ref={hero} className="intro-hero" hidden={reading} aria-labelledby="intro-title">
      <div className="intro-backdrop" aria-hidden="true"/>
      <div className="intro-masthead">
        <a className="intro-logo" href="/" aria-label="CommunIT"><img src="/communit.svg" alt="" width="28" height="28"/><span>Commun<strong>IT</strong></span></a>
        <div className="intro-masthead-meta">
          {mastheadNavigation}
          <span className="intro-place" aria-label="Philippines, Philippine Time"><Icon name="globe" size={15}/><span>Philippines · PHT</span></span>
        </div>
        {mastheadAction}
      </div>
      <div className="intro-stage">
        <div className="intro-copy">
          <h1 id="intro-title" tabIndex={-1}>
            <span className="intro-purpose">Find tech events.</span>{' '}
            <span className="intro-community">Meet your community.</span>
          </h1>
          <p className="intro-scope">Across the Philippines and online.</p>
          <p className="intro-description">Browse meetups, workshops and competitions. Find something to learn, people to meet, and a reason to show up.</p>
        </div>
        <p className="intro-scroll-invitation" data-scrolled={startedScrolling || undefined} aria-hidden={startedScrolling || undefined}>Scroll to browse events<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M12 3v18m-6-6 6 6 6-6"/></svg></p>
        {showcase ?? <HeroShowcase events={board.data?.events || noEvents} paused={reading} preparing={firstOpening}/>}
      </div>
    </section>}
    <div id="directory" ref={content} className="intro-directory"><div ref={directoryReveal} className="intro-directory-content">
      <div className="intro-directory-heading" hidden={reading}><div><h2 tabIndex={-1}>The event board.</h2><p>Browse by date, or filter by interest and how you’d like to attend.</p></div><a href="#intro-title" className="intro-return" onClick={event=>{event.preventDefault();window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});document.getElementById('intro-title')?.focus({preventScroll:true});}}>Back to intro<Icon name="chevron" size={14}/></a></div>
      {!reading && directoryToolbar}
      <ExploreBoard {...board} directoryFooter={directoryFooter}/>
    </div></div>
    </div>
  </div>;
}
