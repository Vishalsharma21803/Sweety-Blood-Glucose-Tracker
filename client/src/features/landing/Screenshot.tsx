interface ScreenshotProps {
  /** Picks the files /screenshots/{name}-{theme}.webp and {name}-{theme}-mobile.webp. */
  name: 'reports' | 'doctor';
  alt: string;
}

const THEME_CLASSES = { light: 'dark:hidden', dark: 'hidden dark:block' };

/** Shows the app in the visitor's theme. Phones get a phone screenshot, so it stays readable. */
export function Screenshot({ name, alt }: ScreenshotProps) {
  return (['light', 'dark'] as const).map((theme) => (
    <picture key={theme} className={THEME_CLASSES[theme]}>
      <source
        media="(max-width: 639px)"
        srcSet={`/screenshots/${name}-${theme}-mobile.webp`}
        width={375}
        height={560}
      />
      <img
        src={`/screenshots/${name}-${theme}.webp`}
        alt={alt}
        width={1180}
        height={name === 'reports' ? 1000 : 640}
        // Browsers skip a lazy image that is hidden, so only one theme is downloaded.
        loading="lazy"
        className="h-auto w-full rounded-lg border border-line"
      />
    </picture>
  ));
}
