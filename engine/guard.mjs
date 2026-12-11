// Extra tidying. This is NOT what keeps data away from search: that is the fixed
// list in queries.mjs and a search call that is never given the brief.

const EMAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.\p{L}{2,}/gu;
const LONG_NUMBER = /\+?\p{Nd}(?:[\s().-]?\p{Nd}){9,}/gu; // 10 or more digits
const LINK = /https?:\/\/[^\s"'<>()\[\]\\]+/gi;

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Removes e-mail addresses, phone-like numbers and the forbidden words.
export function redact(text, forbidden = []) {
  let clean = text.replace(EMAIL, '[email]').replace(LONG_NUMBER, '[number]');
  for (const word of forbidden.filter((w) => w.length > 1)) {
    const inJson = JSON.stringify(word).slice(1, -1);
    clean = clean.replace(new RegExp(escape(inJson), 'giu'), '[business name]');
  }
  return clean;
}

export const linksIn = (text) => (String(text).match(LINK) ?? []).map((link) => link.replace(/[.,;:!?]+$/, ''));

// Removes any web address that no search of this run returned, so that a link
// cannot be used to carry information out when someone opens it.
export function removeUnseenLinks(value, seen) {
  if (typeof value === 'string') {
    return value.replace(LINK, (link) =>
      (seen.has(link.replace(/[.,;:!?]+$/, '')) ? link : '[link removed]'));
  }
  if (Array.isArray(value)) return value.map((item) => removeUnseenLinks(item, seen));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, removeUnseenLinks(v, seen)]));
  }
  return value;
}
