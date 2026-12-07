import {createContext, useContext, useState, type MouseEvent} from 'react';
import type {Opportunity} from './global-opportunities';
import {benefitLabel} from './global-opportunities';
import {WarmProgramFrame} from './warm-card-motion';
import {programHref} from './navigation';

export const ProgramNavigationContext = createContext<((event: MouseEvent<HTMLAnchorElement>) => void) | undefined>(undefined);

const programArtwork: Record<string, {file: string; kind: string}> = {
  ISC2: {file: 'isc2-cc.png', kind: 'isc2'},
  TESDA: {file: 'tesda.png', kind: 'tesda'},
  Microsoft: {file: 'ignite.jpg', kind: 'ignite'},
};

export function learningProgramArtwork(item: Opportunity) {
  return item.auto_review_policy ? undefined : programArtwork[item.publisher];
}

export function LearningProgramArtwork({item, eager = false}: {item: Opportunity; eager?: boolean}) {
  const [failedArtwork, setFailedArtwork] = useState<string | null>(null);
  const assignedArtwork = learningProgramArtwork(item);
  const artwork = assignedArtwork?.file === failedArtwork ? undefined : assignedArtwork;
  return <div className={`learning-program-art learning-program-art-${artwork?.kind ?? 'placeholder'}`} aria-hidden="true">
      {artwork
        ? <img key={artwork.file} src={`/prototypes/learning-cards/${artwork.file}`} alt="" width={artwork.kind === 'ignite' ? 2400 : artwork.kind === 'tesda' ? 262 : 880} height={artwork.kind === 'ignite' ? 1260 : artwork.kind === 'tesda' ? 87 : 880} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailedArtwork(artwork.file)}/>
        : <img key="placeholder" src="/brand/event-placeholder-painting.webp" alt="" width="640" height="640" loading={eager ? 'eager' : 'lazy'} decoding="async"/>}
    </div>;
}

export function LearningProgramCard({item}: {item: Opportunity}) {
  const openProgram = useContext(ProgramNavigationContext);
  // The full TESDA catalogue stays verbatim on its reading page.
  const catalogue = item.publisher === 'TESDA' ? item.benefit.match(/^(.+?[.!?])\s+([\s\S]+)$/) : null;
  return <WarmProgramFrame programId={item.id}><article className="learning-program-card" aria-labelledby={`program-${item.id}`}>
    <a className="learning-program-preview" href={programHref(item.id)} onClick={openProgram} aria-labelledby={`program-${item.id}`}>
    <LearningProgramArtwork item={item}/>
    <div className="learning-program-body">
    <h3 id={`program-${item.id}`}>{item.title}</h3>
    <p className="learning-program-publisher">{item.publisher} · {benefitLabel(item)}</p>
    <p className="learning-program-benefit">{catalogue ? catalogue[1] : item.benefit}</p>
    </div>
    </a>
  </article></WarmProgramFrame>;
}
