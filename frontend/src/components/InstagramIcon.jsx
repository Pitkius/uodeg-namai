/** Classic Instagram glyph for navbar / links. */
export function InstagramIcon({ className = "h-5 w-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <defs>
        <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f58529" />
          <stop offset="45%" stopColor="#dd2a7b" />
          <stop offset="100%" stopColor="#515bd4" />
        </linearGradient>
      </defs>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="url(#ig-grad)" strokeWidth="1.75" />
      <circle cx="12" cy="12" r="4.25" stroke="url(#ig-grad)" strokeWidth="1.75" />
      <circle cx="17.35" cy="6.65" r="1.15" fill="url(#ig-grad)" />
    </svg>
  );
}
