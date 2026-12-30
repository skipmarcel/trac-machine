import { useEffect, useRef, useState } from 'react';

// [ref, onScreen]: whether the element is in view, so looping animations can rest while nobody can see them.
export default function useOnScreen() {
  const ref = useRef(null);
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, onScreen];
}
