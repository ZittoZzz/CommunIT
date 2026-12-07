import {createContext, useCallback, useContext, useEffect, useState} from 'react';
import {recordedDateFormat} from './date-formats';
import './global-opportunities.css';
import {matchesOpportunity, emptyOpportunityFilters, type OpportunityFilters, type Taxonomy} from './opportunity-taxonomy';
import {LearningProgramCard} from './learning-program-card';
import {publicDataUrl} from './public-data';

export type Opportunity = {
  id: string; title: string; publisher: string; url: string; benefit: string;
  eligibility: string; cost_note: string; deadline: string | null; deadline_label: string;
  availability_note: string; checked_at: string; status: 'existing_holders_only' | 'self_paced' | 'limited_access'; taxonomy?: Taxonomy; review_before?: string;
  benefit_kind?: string; auto_review_policy?: string;
};
export function benefitLabel(item: Opportunity) {
  if (item.status === 'existing_holders_only') return 'Existing code holders only';
  if (item.benefit_kind === 'student_benefit') return 'Student benefit';
  if (item.benefit_kind === 'free_credential') return 'Free credential';
  if (item.benefit_kind === 'free_course_badge') return 'Free course + badge';
  return item.status === 'limited_access' ? 'Digital registration required' : 'Free online learning';
}
const automaticPrograms: Record<string, {url: string; publisher: string; benefit: string}> = {
  aws_student_rewards: {url: 'https://builder.aws.com/student-rewards', publisher: 'AWS', benefit: 'student_benefit'},
  microsoft_azure_tasks: {url: 'https://learn.microsoft.com/en-us/credentials/applied-skills/get-started-with-azure-management-tasks/', publisher: 'Microsoft', benefit: 'free_credential'},
  ibm_genai: {url: 'https://ibm.biz/Bde7Me', publisher: 'IBM', benefit: 'free_course_badge'},
};
const DAY = 86400000;
function valid(value: unknown): value is Opportunity {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  const strings = ['id', 'title', 'publisher', 'url', 'benefit', 'eligibility', 'cost_note', 'deadline_label', 'availability_note', 'checked_at'];
  const automatic = typeof item.auto_review_policy === 'string' ? automaticPrograms[item.auto_review_policy] : undefined;
  const program = (item.url === 'https://www.isc2.org/landing/1mcc' && item.publisher === 'ISC2' && item.status === 'existing_holders_only' && typeof item.deadline === 'string') ||
    (item.url === 'https://e-tesda.gov.ph/course/' && item.publisher === 'TESDA' && item.status === 'self_paced' && item.deadline === null) ||
    (item.url === 'https://techcommunity.microsoft.com/blog/skills-hub-blog/heard-it-at-ignite-let%E2%80%99s-get-into-it-/4494135' && item.publisher === 'Microsoft' && item.status === 'limited_access' && item.deadline === null && item.review_before === '2026-12-19') ||
    (!!automatic && item.url === automatic.url && item.publisher === automatic.publisher && item.benefit_kind === automatic.benefit && item.status === 'self_paced' && item.deadline === null);
  return strings.every(key => typeof item[key] === 'string' && !!item[key]) &&
    program && (item.deadline === null || (/^\d{4}-\d{2}-\d{2}$/.test(item.deadline as string) &&
    !Number.isNaN(Date.parse(`${item.deadline}T00:00:00+08:00`)))) &&
    /(Z|[+-]\d{2}:?\d{2})$/i.test(item.checked_at as string) && !Number.isNaN(Date.parse(item.checked_at as string));
}
function current(item: Opportunity, now: number) {
  const checked = Date.parse(item.checked_at);
  return checked <= now && now - checked <= 7 * DAY && (!item.deadline || now < Date.parse(`${item.deadline}T00:00:00+08:00`) + DAY) &&
    (!item.review_before || now < Date.parse(`${item.review_before}T00:00:00+08:00`));
}

export function useOpportunities(enabled: boolean) {
  const [items, setItems] = useState<Opportunity[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState(Date.now);
  const [started, setStarted] = useState(enabled);
  useEffect(() => { if (enabled) setStarted(true); }, [enabled]);
  useEffect(() => {
    if (!started) return;
    const abort = new AbortController();
    setState('loading');
    void fetch(publicDataUrl('opportunities'), {signal: abort.signal}).then(async response => {
      if (!response.ok) throw new Error('unavailable');
      const result: unknown = await response.json();
      if (!result || typeof result !== 'object' || !('opportunities' in result) || !Array.isArray(result.opportunities)) throw new Error('invalid');
      if (!result.opportunities.every(valid)) throw new Error('invalid');
      if (!abort.signal.aborted) { setItems(result.opportunities); setNow(Date.now()); setState('ready'); }
    }).catch(() => { if (!abort.signal.aborted) setState('error'); });
    return () => abort.abort();
  }, [attempt, started]);
  const refreshClock = useCallback(() => setNow(Date.now()), []);
  useEffect(() => {
    const boundaries = items.flatMap(item => [Date.parse(item.checked_at) + 7 * DAY + 1, Date.parse(`${item.deadline}T00:00:00+08:00`) + DAY, Date.parse(`${item.review_before}T00:00:00+08:00`)]).filter(value => value > now);
    const timer = boundaries.length ? setTimeout(refreshClock, Math.min(Math.max(1, Math.min(...boundaries) - Date.now()), DAY)) : undefined;
    window.addEventListener('focus', refreshClock); document.addEventListener('visibilitychange', refreshClock);
    return () => { clearTimeout(timer); window.removeEventListener('focus', refreshClock); document.removeEventListener('visibilitychange', refreshClock); };
  }, [items, now, refreshClock]);
  const retry = useCallback(() => setAttempt(value => value + 1), []);
  return {items: items.filter(item => current(item, now)), state, retry};
}

export type OpportunityCatalog = ReturnType<typeof useOpportunities>;
export const OpportunityCatalogContext = createContext<OpportunityCatalog | null>(null);

export function GlobalOpportunities({hidden, filters = emptyOpportunityFilters, format = '', query = '', compact = false}: {hidden: boolean; filters?: OpportunityFilters; format?: string; query?: string; compact?: boolean}) {
  const catalog = useContext(OpportunityCatalogContext);
  if (!catalog) return null;
  const {items, state, retry} = catalog;
  const mode = format === 'in_person' ? 'onsite' : format;
  const visible = items.filter(item => matchesOpportunity(item, filters) &&
    (!mode || (item.taxonomy?.mode || 'unknown') === mode) &&
    [item.title, item.publisher, item.benefit, item.eligibility].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <section id="global-opportunities" className="global-opportunities" aria-labelledby="global-opportunities-title" hidden={hidden}>
    <header id="courses" tabIndex={-1}><h2 id="global-opportunities-title">Learning &amp; certification</h2><p>Free learning and certification benefits for people in the Philippines. These programs have their own eligibility and availability, separate from event dates.</p></header>
    {state === 'loading' && !visible.length && <p role="status">Checking saved opportunities…</p>}
    {state === 'error' && <p role="status">Couldn’t check learning opportunities. <button className="text-button" onClick={retry}>Try again</button></p>}
    {state === 'ready' && !visible.length && <p>{items.length ? 'No learning programs match these filters.' : 'No verified opportunities available right now. Philippine events are listed above.'}</p>}
    {compact ? <div className="learning-program-grid">{visible.map(item => <LearningProgramCard key={item.id} item={item}/>)}</div> : visible.map(item => <article className="global-opportunity" key={item.id}>
      <div className="global-opportunity-main"><h3>{item.title}</h3><p className="global-opportunity-status">{item.publisher} · {benefitLabel(item)}</p><p>{item.benefit}</p>
        <details><summary>Eligibility, costs and how to use it</summary><div><p>{item.eligibility}</p><p>{item.cost_note}</p><p>{item.availability_note}</p></div></details>
      </div>
      <div className="global-opportunity-action"><p>{item.deadline_label}{item.deadline && <strong><time dateTime={item.deadline}>{recordedDateFormat.format(new Date(`${item.deadline}T12:00:00+08:00`))}</time></strong>}</p><a href={item.url}>{item.status === 'self_paced' ? 'Explore official courses' : 'Check official terms'}</a><small>Terms checked {recordedDateFormat.format(new Date(item.checked_at))}</small></div>
    </article>)}
  </section>;
}
