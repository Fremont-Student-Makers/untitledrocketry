export function Arrow({ diagonal = false, className = '' }: { diagonal?: boolean; className?: string }) {
  return <svg className={`arrow-icon ${className}`} width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">{diagonal ? <path d="M5 19 19 5M5 5h14v14" /> : <path d="M3 12h17m-7-7 7 7-7 7" />}</svg>;
}

export function Mark({ className = '' }: { className?: string }) {
  return <svg className={className} width="49" height="35" viewBox="0 0 58 40" fill="currentColor" role="img" aria-label="UR monogram"><g transform="skewX(-11)"><path d="M8 4h7v19.5c0 4.7 2.1 6.7 6.4 6.7 4.2 0 6.3-2.1 6.3-6.7V4h7v20c0 8.5-5.1 13-13.5 13C12.8 37 8 32.4 8 24Z" /><path fillRule="evenodd" d="M29 4h17.3C53.7 4 57.5 7.8 57.5 14c0 5.9-3.2 9-8.3 10.1L58 36.5h-9.2L40.2 24H35l-.1 12.5H28V4Zm6.1 6.2v7.9h10.1c3.2 0 4.9-1.4 4.9-4 0-2.5-1.6-3.9-4.8-3.9H35.1Z" /></g></svg>;
}

export function SearchIcon() {
  return <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="m12.8 12.8 4.7 4.7" /></svg>;
}