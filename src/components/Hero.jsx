import Crumble from './Crumble.jsx';
import TracBars from './TracBars.jsx';

// The TRAC bars (logo on one side, full name on the other; hidden from screen readers), then the tagline, whose words crumble under the cursor, and what I do.
export default function Hero({ isMobile }) {
  return (
    <section id="top" className="hero">
      <TracBars isMobile={isMobile} />
      <div className="hero__intro" data-reveal="up" data-delay="200">
        <h1 className="hero__title"><Crumble>design</Crumble> - <Crumble>build</Crumble> - <Crumble>repeat</Crumble></h1>
        <p className="hero__lede">Tyler Russell Adams<br />Graphic Design | Web Design | Frontend Dev</p>
      </div>
    </section>
  );
}
