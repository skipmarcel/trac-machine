import LogoDraw from './LogoDraw.jsx';

// Psychic Tiger's open row: the logo draws itself from the centre outward in black, over the photo faded to white.
// The reverse of the white-on-black version in the case. It mounts when the row opens, so it draws again every time.
export default function RowMark({ still }) {
  return (
    <span className="pt-mark"><LogoDraw width={480} part="twin" color="var(--ink)" stroke={1.3} delay={0.5} animate={!still} style={{ width: '100%' }} /></span>
  );
}
