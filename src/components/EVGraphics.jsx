// The two graphics in the Evenload case: how the app fits together, and what its API says to a safe and an unsafe plan.
// Both are real text on the site's own tokens (styles: .ev-* in global.css), so they reflow and stay readable on phones.

const CALLS = [
  ['GET /api/day', 'What does today look like?'],
  ['POST /api/plans/preview', 'What would this plan do?'],
  ['POST /api/events', 'Approve it, please.'],
];

const PARTS = [
  ['EventAdvisor', 'Suggests a plan that bothers as few people as possible.'],
  ['EventPlanner', 'Works out demand for every five minutes of the day.'],
  ['EventService', 'Approves safe plans and refuses the rest.'],
];

export function EVArchitecture() {
  return (
    <section className="ev" aria-label="How Evenload works">
      <div className="ev__head"><h3>How it works</h3><p>The screen asks, and the Java API does the thinking.</p></div>
      <div className="ev__map">
        <div className="ev__box">
          <span className="ev__tag">One Docker container, on Vercel</span>
          <div className="ev__card">
            <span className="ev__kind">The screen</span>
            <h4>React + TypeScript</h4>
            <p>Draws the chart and lets the operator change the plan. It never decides what’s safe.</p>
          </div>
          <ul className="ev__calls">
            {CALLS.map(([call, meaning]) => <li key={call}><code>{call}</code><i aria-hidden="true" /><span>{meaning}</span></li>)}
          </ul>
          <div className="ev__card ev__card--main">
            <span className="ev__kind">The API</span>
            <h4>Java + Spring Boot</h4>
            <dl>{PARTS.map(([name, job]) => <div key={name}><dt>{name}</dt><dd>{job}</dd></div>)}</dl>
          </div>
        </div>
        <i className="ev__link" aria-hidden="true" />
        <div className="ev__card ev__card--out">
          <span className="ev__kind">Outside service</span>
          <h4>Open-Meteo</h4>
          <p>Sends real Austin temperatures, which the API turns into a demand forecast.</p>
        </div>
      </div>
      <p className="ev__foot">Tested on both sides: JUnit for the Java, Vitest for the screen.</p>
    </section>
  );
}

// Real answers from the live API, shortened to the lines that matter.
const ANSWERS = [
  {
    title: 'Everything back on at once', minutes: 0, code: '422', word: 'Refused',
    answer: '{\n  "status": 422,\n  "detail": "This plan still\n    reaches 595 MW, over the\n    limit of 500 MW."\n}',
  },
  {
    title: 'Back on over an hour', minutes: 60, code: '201', word: 'Approved', ok: true,
    answer: '{\n  "status": "APPROVED",\n  "outcome": {\n    "peakAfterMw": 489.5,\n    "underLimit": true\n} }',
  },
];

export function EVAnswers() {
  return (
    <section className="ev" aria-label="How the API checks a plan">
      <div className="ev__head"><h3>One plan, two answers</h3><p>Only the return time is different. The API works out the result itself before it says yes. These are its real answers, shortened.</p></div>
      <div className="ev__answers">
        {ANSWERS.map((a) => (
          <div key={a.code} className="ev__answer">
            <h4>{a.title}</h4>
            <pre><code>{'POST /api/events\n\n{\n  "groupIds": ["pumps", "ev",\n    "water", "ac"],\n  "startMinute": 990,\n  "endMinute": 1185,\n  '}<mark>{`"returnMinutes": ${a.minutes}`}</mark>{'\n}'}</code></pre>
            <p className={'ev__verdict' + (a.ok ? ' ev__verdict--ok' : '')}><span aria-hidden="true">{a.ok ? '✓' : '✕'}</span>{a.word}<code>{a.code}</code></p>
            <pre><code>{a.answer}</code></pre>
          </div>
        ))}
      </div>
    </section>
  );
}
