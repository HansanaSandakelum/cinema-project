const codes: Record<string, string> = {
  Sinhala: 'si',
  Tamil: 'ta',
  Hindi: 'hi',
  Malayalam: 'ml',
  Telugu: 'te',
  Kannada: 'kn',
  Korean: 'ko',
  Japanese: 'ja',
  Chinese: 'zh',
  French: 'fr',
  Spanish: 'es',
};

/** The `lang` value for a title in the movie's own language, so it is read and drawn correctly. */
export const titleLang = (language: string): string | undefined => codes[language];
