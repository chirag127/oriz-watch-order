// Base-aware links. The site is built at the root of out/ and served at https://oriz.in/watch/order/.
// An Astro `base` wins when one is set; otherwise the fixed public path is used.
const astroBase = import.meta.env.BASE_URL.replace(/\/+$/, '');

/** Public root of this site, always with a trailing slash. */
export const ROOT = astroBase ? `${astroBase}/` : '/watch/order/';

/** Link to one franchise page. */
export const franchiseHref = (slug: string): string => `${ROOT}${slug}/`;
