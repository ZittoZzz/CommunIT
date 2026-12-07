import {useRef, type ReactNode, type RefObject} from 'react';
import {benefitLabel, type Opportunity, type OpportunityCatalog} from './global-opportunities';
import {LearningProgramArtwork, learningProgramArtwork} from './learning-program-card';
import {recordedDateFormat} from './date-formats';
import {ContactLink} from './contact';
import {EventBackdrop} from './event-backdrop';
import {Icon} from './App';

export function LearningProgramDetail({active, item, catalog, onBack, masthead, headingRef}: {
  active: boolean; item?: Opportunity; catalog: OpportunityCatalog; onBack: () => void;
  masthead: ReactNode; headingRef: RefObject<HTMLHeadingElement | null>;
}) {
  const host = useRef<HTMLDivElement>(null);
  const artwork = item && learningProgramArtwork(item);
  const title = item?.title || (catalog.state === 'loading' ? 'Opening program' : catalog.state === 'error' ? 'Couldn’t open this program' : 'Program unavailable');
  return <div ref={host} className="learning-detail-page source-surface warm-reading" data-event-colors={item ? '' : undefined} hidden={!active}>
    {active && item && <EventBackdrop key={`${item.id}:${artwork?.file || 'painting'}`} imageUrl={artwork ? `/prototypes/learning-cards/${artwork.file}` : null} host={host}/>}
    {masthead}
    <main className="learning-detail-main warm-detail">
      <button className="source-back warm-back" onClick={onBack}><Icon name="chevron" size={16}/>Back to courses</button>
        <article className="learning-detail-copy event-reading" aria-labelledby="learning-detail-title">
          <header className="event-reading-heading">
            <h1 id="learning-detail-title" ref={headingRef} tabIndex={-1}>{title}</h1>
            {item && <div className="event-reading-byline">
              <p className="organizer"><span className="event-reading-organizer-mark" aria-hidden="true">{Array.from(item.publisher)[0]}</span><span>Offered by <strong>{item.publisher}</strong></span></p>
              <ul className="event-reading-chips" aria-label="Program benefit"><li>{benefitLabel(item)}</li></ul>
            </div>}
          </header>
          {item ? <>
            <div className="learning-detail-layout event-reading-layout">
              <div className="learning-detail-art event-reading-poster"><LearningProgramArtwork key={item.id} item={item} eager/></div>
              <section className="event-reading-essentials" aria-label="Course details at a glance">
                <dl className="event-reading-facts">
                  <div className="schedule-detail"><dt><Icon name="calendar" size={20}/><span className="sr-only">Availability</span></dt><dd>
                    <p className="learning-detail-fact-label" aria-hidden="true">Availability</p>
                    <p>{item.deadline_label}{item.deadline && <strong className="learning-detail-deadline"><time dateTime={item.deadline}>{recordedDateFormat.format(new Date(`${item.deadline}T12:00:00+08:00`))}</time></strong>}</p>
                  </dd></div>
                  <div><dt><Icon name="users" size={20}/><span className="sr-only">Who can use it</span></dt><dd><p className="learning-detail-fact-label" aria-hidden="true">Who can use it</p><p>{item.eligibility}</p></dd></div>
                  <div><dt><Icon name="ticket" size={20}/><span className="sr-only">Costs and conditions</span></dt><dd><p className="learning-detail-fact-label" aria-hidden="true">Costs and conditions</p><p>{item.cost_note}</p></dd></div>
                </dl>
                <div className="learning-detail-action actions">
                  <a className="button primary" href={item.url} data-analytics-event="course_click" data-analytics-id={item.id}>
                    {item.auto_review_policy ? 'View official program' : item.status === 'self_paced' ? 'Explore official courses' : 'Check official terms'}
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M6 18 18 6M7 6h11v11"/></svg>
                  </a>
                </div>
              </section>
            </div>
            <div className="event-reading-content">
              <section className="event-detail-body event-description" aria-labelledby="learning-about"><h2 id="learning-about">About this program</h2><p className="learning-detail-benefit">{item.benefit}</p></section>
              <aside className="event-reading-evidence" aria-labelledby="learning-availability"><h2 id="learning-availability">Availability details</h2><p>{item.availability_note}</p><div className="event-reading-source"><p>Terms checked <time dateTime={item.checked_at}>{recordedDateFormat.format(new Date(item.checked_at))}</time></p></div></aside>
            </div>
          </> : <div className="learning-detail-state">
            <p role="status">{catalog.state === 'loading' ? 'Loading the saved program details…' : catalog.state === 'error' ? 'Couldn’t load learning opportunities. Please try again.' : 'This program is no longer available on CommunIT. Browse courses for current learning opportunities.'}</p>
            {catalog.state === 'error' && <button className="button primary" onClick={catalog.retry}>Try again</button>}
          </div>}
        </article>
    </main>
    <footer className="source-page-footer warm-footer"><span>Learning &amp; certification</span><ContactLink/><span aria-label="Philippines, Philippine Time">Philippines · PHT</span></footer>
  </div>;
}
