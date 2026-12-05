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
            <strong>I'm a freelance designer and software engineer </strong>with
            a background that spans graphic design, web development, and
            business ownership. I enjoy working at the intersection of visual
            design and technology, bringing creative ideas to life through
            thoughtful design and functional, well-built software.
          </p>
          <p className="about__body" data-reveal="up" data-delay="80">
            With over 15 years of entrepreneurship behind me, including owning
            and operating my own tattoo business, I've developed a strong
            foundation in business management, client relationships, creative
            problem-solving, and project ownership. Running a business taught me
            how to wear many hats, manage competing priorities, and take a
            project from an initial idea through execution.
          </p>
          <p className="about__body" data-reveal="up" data-delay="160">
            My work combines visual communication and technical problem-solving,
            from branding and digital design to frontend development and
            full-stack applications. I'm always interested in exploring new
            tools, technologies, and ways to build better digital experiences.
          </p>
          <p className="about__body" data-reveal="up" data-delay="240">
            I enjoy being creative, solving problems, and working with people
            who value good ideas, thoughtful design, and solid execution.
          </p>
        </div>
      </div>
    </section>
  );
}
