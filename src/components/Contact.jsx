import { useState } from 'react';
import { FORMSPREE_ID, EMAIL, LINKEDIN, GITHUB, INSTAGRAM } from '../config.js';

const ext = { target: '_blank', rel: 'noopener noreferrer' };

// Contact form, sent through Formspree (form ID in src/config.js). Formspree emails each message to the account's
// address. The address itself is shown as a plain mailto link under the social links.
function ContactForm() {
  const [state, setState] = useState('idle');   // idle | sending | sent | error
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setState('sending'); setError('');
    try {
      const r = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error((data.errors && data.errors.map((x) => x.message).join(' ')) || 'Your message could not be sent.');
      form.reset(); setState('sent');
    } catch (err) {
      setError(err.message || 'Your message could not be sent.'); setState('error');
    }
  };

  if (state === 'sent') {
    return (
      <p className="cform__done" role="status">
        Thanks, your message is on its way. I'll get back to you soon.
        <button type="button" className="cform__again" onClick={() => setState('idle')}>Send another</button>
      </p>
    );
  }

  return (
    <form className="cform" onSubmit={onSubmit}>
      <div className="cform__row">
        <label className="cform__field">
          <span>Name</span>
          <input type="text" name="name" autoComplete="name" required maxLength={120} />
        </label>
        <label className="cform__field">
          <span>Email</span>
          <input type="email" name="email" autoComplete="email" required maxLength={200} />
        </label>
      </div>
      <label className="cform__field">
        <span>Message</span>
        <textarea name="message" rows={5} required maxLength={5000} />
      </label>
      {/* honeypot: hidden from people, filled in by spam bots, and Formspree discards those */}
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="cform__trap" aria-hidden="true" />
      {state === 'error' && <p className="cform__error" role="alert">{error}</p>}
      <button type="submit" className="cform__send" data-btn="1" disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : <>Send message <span aria-hidden="true">→</span></>}
      </button>
    </form>
  );
}

export default function Contact() {
  return (
    <footer id="contact" className="contact">
      <div className="contact__card">
        <div className="contact__head">
          <span className="contact__label">Contact</span>
          <h2 className="contact__title" data-head="">Let's talk</h2>
          <div className="btn-row">
            <a href={LINKEDIN} {...ext} className="chip" data-btn="1">LinkedIn</a>
            <a href={GITHUB} {...ext} className="chip" data-btn="1">GitHub</a>
            <a href={INSTAGRAM} {...ext} className="chip" data-btn="1">Instagram</a>
          </div>
          <a href={'mailto:' + EMAIL} className="contact__email">{EMAIL}</a>
        </div>
        <div className="contact__links">
          <ContactForm />
        </div>
        {/* for existing clients, so it stays out of the main nav */}
        <div className="contact__foot"><a href="/work-with-trac/" className="contact__pay">Client payments</a></div>
      </div>
    </footer>
  );
}
