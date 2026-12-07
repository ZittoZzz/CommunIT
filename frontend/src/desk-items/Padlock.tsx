export default function Padlock() {
  return <>
    <path fill="white" d="M19 17v-5a10 10 0 0 1 20 0v5h-5v-5a5 5 0 0 0-10 0v5z"/>
    <rect x="15" y="16" width="28" height="18" rx="3" fill="var(--warm)"/>
    <circle cx="29" cy="23" r="2" fill="white"/>
    <path d="M29 25v4"/>
  </>;
}
