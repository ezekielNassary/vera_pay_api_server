type IconProps = {
  size?: number;
  className?: string;
};

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export function CheckIcon({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...stroke}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function ShieldIcon({ size = 18, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...stroke}>
      <path d="M12 3.2 19 6v5.9c0 4.4-2.9 7.4-7 9-4.1-1.6-7-4.6-7-9V6l7-2.8Z" />
      <path d="m9.3 12.1 1.9 1.9 3.5-3.6" />
    </svg>
  );
}

export function LedgerIcon({ size = 18, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...stroke}>
      <path d="M6 3.8h9.5L19 7.3v12.9H6z" />
      <path d="M9 9.5h6M9 13h6M9 16.5h3.5" />
    </svg>
  );
}

export function KeyIcon({ size = 18, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...stroke}>
      <circle cx="8.5" cy="12" r="3.7" />
      <path d="M12.2 12H20m-2.6 0v3m-2.4-3v2.2" />
    </svg>
  );
}

export function LockIcon({ size = 18, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...stroke}>
      <rect x="4.8" y="10.5" width="14.4" height="9.2" rx="2.2" />
      <path d="M8.4 10.5V8.2a3.6 3.6 0 0 1 7.2 0v2.3" />
    </svg>
  );
}

export function SpeakerIcon({ size = 18, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...stroke}>
      <path d="M11 5 6.6 8.8H3.5v6.4h3.1L11 19z" />
      <path d="M15 9.2a4 4 0 0 1 0 5.6M17.8 6.6a7.8 7.8 0 0 1 0 10.8" />
    </svg>
  );
}

export function RefreshIcon({ size = 18, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...stroke}>
      <path d="M19.5 12a7.5 7.5 0 1 1-2.6-5.7" />
      <path d="M19.8 4.8v4.4h-4.4" />
    </svg>
  );
}

export function CardIcon({ size = 18, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...stroke}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.4" />
      <path d="M3 10h18M6.6 14.6h4" />
    </svg>
  );
}

export function ContactlessIcon({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6.4 8.2a6.4 6.4 0 0 1 0 7.6M10 6a9.6 9.6 0 0 1 0 12M13.6 3.8a12.8 12.8 0 0 1 0 16.4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BrandMark({ className }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="rgba(47,224,138,0.1)" />
      <path d="M14 20h9.4l8.6 21.3L40.6 20H50L36.2 50h-8.4L14 20Z" fill="currentColor" />
      <circle cx="48" cy="44" r="4" fill="currentColor" opacity=".45" />
    </svg>
  );
}
