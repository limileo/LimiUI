declare const UI_LOGO_PATH: string;

/** 在插画和键帽中沿用父级填色，L 始终镂空。 */
export function Mark() {
  return <path d={UI_LOGO_PATH} fillRule="evenodd" clipRule="evenodd" />;
}

export function BrandLogo() {
  return (
    <svg width="24" height="24" viewBox="0 0 60 60" fill="currentColor" aria-hidden>
      <Mark />
    </svg>
  );
}
