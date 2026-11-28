type LogoProps = {
  /** "dark" = ink on light backgrounds; "light" = white on dark backgrounds */
  tone?: "dark" | "light";
  className?: string;
  title?: string;
};

const OXIDE = "#A4442A";
const INK = "#121212";
const WHITE = "#FFFFFF";

/** The forged F: a slanted oxide top bar over a forward-leaning ink stem, cut like struck steel. */
function MarkPaths({ ink }: { ink: string }) {
  return (
    <>
      <path d="M15 7 H43 L37.5 15 H13.6 Z" fill={OXIDE} />
      <path d="M15 7 H23 L18 36 L9 42 Z" fill={ink} />
      <path d="M20 21.5 H35 L30.5 28 H19 Z" fill={ink} />
    </>
  );
}

/** Ferror lockup: forged-F mark, FERROR wordmark (oxide O), CLOTHING subline. */
export function Logo({ tone = "dark", className, title = "Ferror" }: LogoProps) {
  const ink = tone === "dark" ? INK : WHITE;
  const sub = tone === "dark" ? "#6B6862" : "rgba(255,255,255,.6)";
  return (
    <svg viewBox="0 0 172 48" role="img" aria-label={title} className={className}>
      <MarkPaths ink={ink} />
      <text
        x="52"
        y="29"
        textLength="118"
        lengthAdjust="spacingAndGlyphs"
        fill={ink}
        style={{ fontFamily: "var(--font-sans)", fontSize: 23, fontWeight: 800, letterSpacing: 1 }}
      >
        FERR<tspan fill={OXIDE}>O</tspan>R
      </text>
      <text
        x="53"
        y="42"
        textLength="116"
        lengthAdjust="spacing"
        fill={sub}
        style={{ fontFamily: "var(--font-sans)", fontSize: 7.5, fontWeight: 600 }}
      >
        CLOTHING
      </text>
    </svg>
  );
}

/** Square forged-F monogram (favicon / avatar / compact header). */
export function LogoMark({ className, title = "Ferror", tone = "dark" }: LogoProps) {
  return (
    <svg viewBox="0 0 48 48" role="img" aria-label={title} className={className}>
      <MarkPaths ink={tone === "dark" ? INK : WHITE} />
    </svg>
  );
}
