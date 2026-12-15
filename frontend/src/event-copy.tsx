import type {ReactNode} from 'react';

// Keep saved wording intact; shorten only the preview, at a sentence or word boundary.
export function eventExcerpt(value: string, limit = 140): string {
  const text = value.trim().replace(/\s+/g, ' ');
  if (text.length <= limit) return text;
  const preview = text.slice(0, limit + 1);
  const sentences = [...preview.matchAll(/[.!?](?=\s|$)/g)];
  const end = sentences.find(sentence => sentence.index >= 24)?.index;
  if (end !== undefined) return text.slice(0, end + 1);
  const boundary = preview.lastIndexOf(' ');
  return `${text.slice(0, boundary > 0 ? boundary : limit).trimEnd()}…`;
}

function descriptionParts(text: string) {
  // Support the organizer's paired *emphasis*, **bold** and ***both***.
  // Unmatched/escaped markers stay literal; all content remains React text.
  const parts: {text: string; emphasis: number}[] = [];
  const emphasis = /(?<![\\*])(\*{1,3})(?![\s*])([^*]+?)(?<![\\\s])\1(?!\*)/g;
  let cursor = 0;
  for (const match of text.matchAll(emphasis)) {
    parts.push({text: text.slice(cursor, match.index), emphasis: 0});
    parts.push({text: match[2], emphasis: match[1].length});
    cursor = match.index + match[0].length;
  }
  parts.push({text: text.slice(cursor), emphasis: 0});
  return parts;
}

function descriptionInline(text: string): ReactNode {
  return descriptionParts(text).map((part, index) => part.emphasis === 0 ? part.text
    : part.emphasis === 1 ? <em key={index}>{part.text}</em>
    : <strong key={index}>{part.emphasis === 3 ? <em>{part.text}</em> : part.text}</strong>);
}

function descriptionPreview(text: string, limit = 360): string {
  const parts = descriptionParts(text);
  const plain = parts.map(part => part.text).join('');
  if (plain.length <= limit) return text;
  const boundary = plain.slice(0, limit + 1).search(/\s+\S*$/);
  const prefix = plain.slice(0, boundary > 0 ? boundary : limit)
    .replace(/\r?\n[ \t]*[-*•]$/, '').trimEnd().replace(/[\uD800-\uDBFF]$/, '');
  let remaining = prefix.length;
  // Cut at a word boundary while retaining paired emphasis around partial text.
  return parts.map(part => {
    const content = part.text.slice(0, remaining);
    remaining = Math.max(0, remaining - part.text.length);
    const marker = '*'.repeat(part.emphasis);
    return content ? `${marker}${content}${marker}` : '';
  }).join('') + '…';
}

export function EventDescription({text, preview = false}: {text: string; preview?: boolean}) {
  // Long plain-text imports often retain single line breaks but lose paragraph
  // spacing. Use those existing boundaries; never summarize or rewrite the copy.
  const plainImport = !preview && text.length > 600 && !/\n\s*\n/.test(text);
  const lines = (preview ? descriptionPreview(text) : text).split(/\r?\n/);
  const blocks: {kind: 'paragraph' | 'list' | 'heading'; lines: string[]}[] = [];
  let current: typeof blocks[number] | undefined;
  for (const [index, line] of lines.entries()) {
    if (!line.trim()) { current = undefined; continue; }
    const bullet = line.match(/^\s*[-*•]\s+(.+)$/);
    const label = line.trim();
    const words = label.split(/\s+/);
    // Only short, standalone labels with a clear following prose block or an
    // all-caps source heading qualify. Names/roles in consecutive short lines stay prose.
    const heading = plainImport && !bullet && label.length <= 80 && words.length >= 2 && words.length <= 10
      && /^[\p{L}\p{N}][\p{L}\p{N}\s&,:’'–—-]*$/u.test(label) && !/[,:]$/.test(label)
      && ((label === label.toLocaleUpperCase() && /\p{L}/u.test(label))
        || ((lines[index + 1]?.trim().length ?? 0) > 100 && /[.!?]$/.test(lines[index + 1].trim())));
    const kind = bullet ? 'list' : heading ? 'heading' : 'paragraph';
    const paragraphBreak = plainImport && kind === 'paragraph' && current?.kind === 'paragraph'
      && (line.length > 100 || current.lines.at(-1)!.length > 100);
    if (!current || current.kind !== kind || kind === 'heading' || paragraphBreak) {
      current = {kind, lines: []}; blocks.push(current);
    }
    current.lines.push(bullet ? bullet[1] : line);
  }
  return <>{blocks.map((block, index) => block.kind === 'list'
    ? <ul key={index}>{block.lines.map((line, item) => <li key={item}>{descriptionInline(line)}</li>)}</ul>
    : block.kind === 'heading' ? <h4 className="event-description-subheading" key={index}>{descriptionInline(block.lines[0])}</h4>
    : <p key={index}>{descriptionInline(block.lines.join('\n'))}</p>)}</>;
}
