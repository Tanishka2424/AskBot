import SceneArt from './SceneArt';
import { GREETINGS, thoughtOfTheDay, dateLabel } from '../lib/time';

const CHIPS = [
  { label: 'Explain simply', prompt: 'Explain this simply: ' },
  { label: 'Debug my code', prompt: 'Help me debug this code:\n' },
  { label: 'Draft something', prompt: 'Help me draft ' },
];

export default function Welcome({ period, composer, onPick }) {
  const [first, ...rest] = GREETINGS[period].split(' ');
  return (
    <section className="welcome">
      <div className="art">
        <SceneArt period={period} />
        <div className="art-text">
          <div className="cap">Thought of the day</div>
          <p className="art-thought">{thoughtOfTheDay()}</p>
          <div className="cap">{dateLabel()}</div>
        </div>
      </div>
      <div className="welcome-copy">
        <h1>{first}<br />{rest.join(' ')}.</h1>
        <p className="sub">What are we curious about today?</p>
        {composer}
        <div className="chips">
          {CHIPS.map((c) => <button key={c.label} className="chip" onClick={() => onPick(c.prompt)}>{c.label}</button>)}
        </div>
      </div>
    </section>
  );
}
