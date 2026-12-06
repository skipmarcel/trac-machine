// "https://www.forresterkarr.com/" → "forresterkarr.com", for "Visit …" link labels.
export const domainOf = (url) => new URL(url).hostname.replace(/^www\./, '');
export const ext = { target: '_blank', rel: 'noopener noreferrer' };
// The live-site link's text: the case's own label, else "Visit <domain>".
export const visitLabel = (p) => p.urlLabel || 'Visit ' + domainOf(p.url);
