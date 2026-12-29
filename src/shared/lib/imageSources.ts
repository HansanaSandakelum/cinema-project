const TMDB = /^(https:\/\/image\.tmdb\.org\/t\/p\/)w\d+(\/.+)$/;

/** Sizes that image.tmdb.org serves for each kind of picture. */
const widths = { poster: [342, 500, 780], backdrop: [780, 1280] } as const;

/** A srcset for TMDB images. Other addresses have one size only, so they return undefined. */
export function imageSrcSet(url: string, kind: keyof typeof widths): string | undefined {
  const match = TMDB.exec(url);
  if (!match) return undefined;
  return widths[kind].map((w) => `${match[1]}w${w}${match[2]} ${w}w`).join(', ');
}
