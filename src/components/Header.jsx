import { GITHUB } from '../config.js';
import { LOGO } from './tracLogos.js';

const LINKS = [['#work', 'Work'], ['#about', 'About'], ['#contact', 'Contact']];

const WWT = '/work-with-trac/';
const ext = { target: '_blank', rel: 'noopener noreferrer' };
// GitHub's mark, drawn in currentColor so it follows the header's link colours
const GitHubMark = () => (
  <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
  </svg>
);

// The outline TRAC logo from the hero, as the home button
const Brand = ({ href }) => (
  <a href={href} className="header__brand" aria-label="Trac Machine, home">
    <svg viewBox="-2 -2 459.92 147.15" aria-hidden="true" focusable="false">
      {LOGO.map((d, i) => <path key={i} d={d} />)}
    </svg>
  </a>
);

// home: on the portfolio page the section links are in-page anchors; elsewhere they point back to /.
export default function Header({ isMobile, menuOpen, setMenuOpen, home = true }) {
  const base = home ? '' : '/';
  if (isMobile) {
    return (
      <header className={'header' + (menuOpen ? ' is-open' : '')}>
        <div className="header__bar">
          <Brand href={base + '#top'} />
          <button className="menu-btn" aria-expanded={menuOpen} aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>
            <span className="burger" aria-hidden="true"><i /><i /><i /></span>
          </button>
        </div>
        {menuOpen && (
          <nav className="mobile-nav">
            {LINKS.map(([href, label]) => <a key={href} href={base + href}>{label} <span>→</span></a>)}
            <a href={WWT}>Work With TRAC <span>→</span></a>
            <a href={GITHUB} {...ext}>GitHub <span>↗</span></a>
          </nav>
        )}
      </header>
    );
  }
  return (
    <header className="header">
      <div className="header__grid">
        <Brand href={base + '#top'} />
        <nav className="header__links">
          {LINKS.map(([href, label]) => <a key={href} href={base + href} data-nav="">{label}</a>)}
          <a href={WWT} data-nav="">Work With TRAC</a>
          <a href={GITHUB} {...ext} className="header__gh" aria-label="GitHub" title="GitHub"><GitHubMark /></a>
        </nav>
      </div>
    </header>
  );
}
