import LogoDraw from './LogoDraw.jsx';
import useOnScreen from '../../hooks/useOnScreen.js';

// Psychic Tiger's open row: the logo draws itself from the centre outward in black, over the photo faded to white,
// holds, fades and draws again. The reverse of the white-on-black version in the case. It runs only while in view.
export default function RowMark({ still }) {
  const [ref, onScreen] = useOnScreen();
  return (
    <span ref={ref} className="pt-mark"><LogoDraw width={480} part="twin" color="var(--ink)" stroke={1.3} delay={0.5} animate={!still} loop paused={!onScreen} style={{ width: '100%' }} /></span>
  );
}
