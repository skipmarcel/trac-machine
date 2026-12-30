export default function About() {
  return (
    <section id="about" className="section section--about" data-sec="">
      <div className="about">
        <span className="label" data-scramble="">
          About
        </span>
        <figure className="about__fig" data-reveal="up">
          <img src="/assets/tyler.jpg" alt="Tyler Russell Adams" />
        </figure>
        <div className="about__text">
          <p className="about__body" data-reveal="up">
            <strong>I’m a graphic designer and frontend developer in Portland,
            Oregon.</strong> I can take a project from the first logo sketch to
            a finished website.
          </p>
          <p className="about__body" data-reveal="up" data-delay="80">
            I studied graphic design at Platt College in San Diego, then
            designed CD and DVD packaging and managed prepress at Bullseye Disc.
            That job taught me to care about the details, because you can’t fix
            a mistake once it’s printed.
          </p>
          <p className="about__body" data-reveal="up" data-delay="160">
            In 2010 I opened my own tattoo shop and ran it for 15 years. I drew
            custom work for clients, managed the business, and learned how to
            listen, take feedback and deliver work people keep for life.
          </p>
          <p className="about__body" data-reveal="up" data-delay="240">
            I later trained in web and mobile development at Epicodus. Now I
            design and build websites for clients including a woodworker, a
            personal trainer, a family farm and an author, along with apps of
            my own.
          </p>
          <p className="about__body" data-reveal="up" data-delay="320">
            <strong>I’m looking for remote work anywhere in the US, full-time or
            contract.</strong> I’m also open to hybrid roles in the San
            Francisco Bay Area.
          </p>
        </div>
      </div>
    </section>
  );
}
