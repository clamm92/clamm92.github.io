import { useCallback, useState } from "react";
import "../styles/fade-image.css";

/**
 * Drop-in <img> that stays hidden until fully decoded, then fades in.
 * Pair the parent with the `img-skeleton` class to show a shimmer meanwhile.
 */
function FadeImage({ src, className = "", onLoad, onError, ...imgProps }) {
  // Track which src finished so a changed src automatically resets to hidden.
  const [settledSrc, setSettledSrc] = useState(null);
  const isSettled = settledSrc === src;

  const markSettled = useCallback(() => setSettledSrc(src), [src]);

  // Cached images can finish before React attaches onLoad; catch them on mount.
  const imgRef = useCallback(
    (node) => {
      if (node?.complete && node.naturalWidth > 0) markSettled();
    },
    [markSettled]
  );

  return (
    <img
      {...imgProps}
      ref={imgRef}
      src={src}
      className={`fade-image ${isSettled ? "is-loaded" : ""} ${className}`.trim()}
      onLoad={(event) => {
        markSettled();
        onLoad?.(event);
      }}
      onError={(event) => {
        // Reveal on failure too, so the browser's broken-image state isn't invisible.
        markSettled();
        onError?.(event);
      }}
    />
  );
}

export default FadeImage;
