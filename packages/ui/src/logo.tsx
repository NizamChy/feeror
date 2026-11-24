type LogoProps = {
  /** "dark" = ink letters for light backgrounds; "light" = bone letters for dark backgrounds */
  tone?: "dark" | "light";
  className?: string;
  title?: string;
};

/** Ferror wordmark. The O is always Oxide. */
export function Logo({ tone = "dark", className, title = "Ferror" }: LogoProps) {
  const ink = tone === "dark" ? "#0E0E0E" : "#F4F1EA";
  return (
    <svg viewBox="-2 -2 248 44" role="img" aria-label={title} className={className}>
      <g fill="none" stroke={ink} strokeWidth={6} strokeLinejoin="miter">
        <path d="M3 40 V3 H27 M3 20 H22" />
        <path d="M69 3 H45 V37 H69 M45 20 H65" />
        <path d="M87 40 V3 H101 A8.5 8.5 0 0 1 101 20 H87 M99 20 L112 40" />
        <path d="M129 40 V3 H143 A8.5 8.5 0 0 1 143 20 H129 M141 20 L154 40" />
        <ellipse cx="184" cy="20" rx="14" ry="17" stroke="#A4442A" />
        <path d="M217 40 V3 H231 A8.5 8.5 0 0 1 231 20 H217 M229 20 L242 40" />
      </g>
    </svg>
  );
}

/** Square F monogram (favicon / avatar). */
export function LogoMark({ className, title = "Ferror" }: Omit<LogoProps, "tone">) {
  return (
    <svg viewBox="0 0 64 64" role="img" aria-label={title} className={className}>
      <rect width="64" height="64" fill="#0E0E0E" />
      <path d="M21 50 V15 H44 M21 32 H39" fill="none" stroke="#F4F1EA" strokeWidth={6} />
      <rect x="42" y="42" width="8" height="8" fill="#A4442A" />
    </svg>
  );
}
