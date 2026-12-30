import { useEffect } from 'react';
import useOnScreen from '../hooks/useOnScreen.js';

// A silent, decorative video on a loop. It starts loading when it first comes into view and rests while out of view.
// sources: [[url, type], ...], best first; the browser takes the first it can play.
// still (reduced motion): shows the last moment of the video, not moving.
export default function LoopVideo({ sources, still, className }) {
  const [ref, onScreen] = useOnScreen();
  useEffect(() => {
    const v = ref.current;
    if (still) return;
    if (onScreen) v.play().catch(() => {});   // a browser can refuse to autoplay (e.g. low power mode)
    else v.pause();
  }, [onScreen, still]);
  return (
    <video ref={ref} className={className} muted loop playsInline preload={still ? 'auto' : 'none'} disablePictureInPicture aria-hidden="true" tabIndex={-1}
      onLoadedMetadata={still ? (e) => { e.currentTarget.currentTime = e.currentTarget.duration - 0.1; } : undefined}>
      {sources.map(([src, type]) => <source key={src} src={src} type={type} />)}
    </video>
  );
}
