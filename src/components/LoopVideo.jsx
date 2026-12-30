import { useEffect, useState } from 'react';
import useOnScreen from '../hooks/useOnScreen.js';

// A silent, decorative video on a loop. It rests while out of view, and starts loading when it first comes into view,
// or with the page if early is set (for small files).
// sources: [[url, type], ...], best first; the browser takes the first it can play.
// still (reduced motion): shows the last moment of the video, not moving.
// fade: fades out at the end of each pass and back in as it starts over, instead of jumping back to the first frame.
const FADE = 0.6, FADE_AT = 0.9;   // seconds: the fade's length, and how long before the end it starts (timeupdate only fires about every 0.25s)

export default function LoopVideo({ sources, still, className, fade = false, early = false }) {
  const [ref, onScreen] = useOnScreen();
  const fading = fade && !still;
  const [shown, setShown] = useState(!fading);
  useEffect(() => {
    const v = ref.current;
    if (still) return;
    if (onScreen) v.play().catch(() => {});   // a browser can refuse to autoplay (e.g. low power mode)
    else v.pause();
  }, [onScreen, still]);
  return (
    <video ref={ref} className={className} muted loop={!fading} playsInline preload={still || early ? 'auto' : 'none'} disablePictureInPicture aria-hidden="true" tabIndex={-1}
      style={fading ? { opacity: shown ? 1 : 0, transition: `opacity ${FADE}s ease` } : undefined}
      onPlaying={fading ? (e) => setShown(e.currentTarget.currentTime < e.currentTarget.duration - FADE_AT) : undefined}
      onTimeUpdate={fading ? (e) => { if (e.currentTarget.currentTime >= e.currentTarget.duration - FADE_AT) setShown(false); } : undefined}
      onEnded={fading ? (e) => { e.currentTarget.currentTime = 0; e.currentTarget.play().catch(() => {}); } : undefined}
      onLoadedMetadata={still ? (e) => { e.currentTarget.currentTime = e.currentTarget.duration - 0.1; } : undefined}>
      {sources.map(([src, type]) => <source key={src} src={src} type={type} />)}
    </video>
  );
}
