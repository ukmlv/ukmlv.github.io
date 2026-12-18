// Languages a blog post can be written in (the `lang` field, checked in
// src/content.config.ts), each with its Open Graph locale for link previews
// (og:locale, set by BaseLayout.astro on pages that are not in English). To allow
// another language, add it here; the site's fonts already include Cyrillic, Greek
// and Vietnamese letters (see global.css).
export const LOCALES = {
	en: "en_US",
	ru: "ru_RU",
} as const;

export type Language = keyof typeof LOCALES;

export const LANGUAGES = Object.keys(LOCALES) as [Language, ...Language[]];
