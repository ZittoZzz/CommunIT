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

export function EventDescription({text}: {text: string}) {
  // Honor supplied paragraphs and explicit bullet lines without guessing structure
  // or treating an organizer's saved text as HTML.
  const blocks: {kind: 'paragraph' | 'list'; lines: string[]}[] = [];
  let current: typeof blocks[number] | undefined;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) { current = undefined; continue; }
    const bullet = line.match(/^\s*[-*•]\s+(.+)$/);
    const kind = bullet ? 'list' : 'paragraph';
    if (!current || current.kind !== kind) {
      current = {kind, lines: []}; blocks.push(current);
    }
    current.lines.push(bullet ? bullet[1] : line);
  }
  return <>{blocks.map((block, index) => block.kind === 'list'
    ? <ul key={index}>{block.lines.map((line, item) => <li key={item}>{line}</li>)}</ul>
    : <p key={index}>{block.lines.join('\n')}</p>)}</>;
}
