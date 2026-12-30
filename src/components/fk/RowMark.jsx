import LoopVideo from '../LoopVideo.jsx';

// Forrester Karr's open row: the animated FK logo on a loop over the beams photo. The video is white on black;
// the blend mode in global.css (.fk-mark) drops the black out, so only the logo shows. It fades out and in between passes.
export default function RowMark({ still }) {
  return <LoopVideo className="fk-mark" still={still} fade early sources={[['/assets/fk/fk-logo-animation.mp4', 'video/mp4']]} />;
}
