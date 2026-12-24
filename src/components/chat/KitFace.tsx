/** Kit's head, for the chat window and its button. */
export default function KitFace({ className }: { className?: string }) {
  return (
    <svg viewBox="8 0 104 92" className={className} aria-hidden>
      <line x1="60" y1="30" x2="60" y2="13" stroke="#0b0b0a" strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="10" r="6" fill="var(--color-accent)" stroke="#0b0b0a" strokeWidth="2.5" />
      <rect x="13" y="47" width="11" height="20" rx="5" fill="#efeee9" stroke="#0b0b0a" strokeWidth="2.5" />
      <rect x="96" y="47" width="11" height="20" rx="5" fill="#efeee9" stroke="#0b0b0a" strokeWidth="2.5" />
      <rect x="21" y="28" width="78" height="58" rx="19" fill="#efeee9" stroke="#0b0b0a" strokeWidth="2.5" />
      <rect x="30" y="37" width="60" height="40" rx="13" fill="#0b0b0a" />
      <rect x="43" y="48" width="10" height="15" rx="5" fill="var(--color-accent)" />
      <rect x="67" y="48" width="10" height="15" rx="5" fill="var(--color-accent)" />
      <path d="M53 69 q7 5 14 0" fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
