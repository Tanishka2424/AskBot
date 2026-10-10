const P = {
  plus: 'M12 5v14M5 12h14', list: 'M4 6h16M4 12h16M4 18h10', arrow: 'M5 12h14M13 6l6 6-6 6',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4', edit: 'M4 20h4L19 9l-4-4L4 16v4z',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', close: 'M6 6l12 12M18 6L6 18',
  copy: 'M9 9h10v11H9zM5 15V4h10', check: 'M5 12l5 5L19 7',
};
export default function Icon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name]} />
    </svg>
  );
}
// Arch-and-sun mark used as logo and as the assistant avatar.
export function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true" className="logo">
      <path d="M3 27V15a12 12 0 0 1 24 0v12Z" fill="currentColor" />
      <circle cx="15" cy="21" r="5" fill="#E8A33D" />
    </svg>
  );
}
