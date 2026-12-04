// Client names that link to their site wherever they appear in rendered copy.
const BRANDS = { CLEAResult: 'https://www.clearesult.com/' };
const RE = new RegExp('(' + Object.keys(BRANDS).join('|') + ')');

// linkBrands('… for CLEAResult.') → ['… for ', <a>CLEAResult</a>, '.']; non-strings pass through.
export function linkBrands(text) {
  if (typeof text !== 'string' || !RE.test(text)) return text;
  return text.split(RE).map((part, i) =>
    BRANDS[part]
      ? <a key={i} className="inline-link" href={BRANDS[part]} target="_blank" rel="noopener noreferrer">{part}</a>
      : part
  );
}
