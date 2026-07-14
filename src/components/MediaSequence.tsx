import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Handedness, MediaSequence as MediaSequenceType } from "../types";

interface Props {
  sequence: MediaSequenceType;
  handedness: Handedness;
}

export function MediaSequence({ sequence, handedness }: Props) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const figureRef = useRef<HTMLElement>(null);
  const frame = sequence.frames[index];

  useEffect(() => {
    setIndex(0);
    setFailed(false);
  }, [sequence.id]);

  const go = (next: number) => {
    const bounded = Math.min(sequence.frames.length - 1, Math.max(0, next));
    setIndex(bounded);
    setFailed(false);
    requestAnimationFrame(() => figureRef.current?.focus());
  };

  return (
    <section
      className="media-sequence"
      aria-label={`Instructional sequence, ${sequence.frames.length} frames`}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") go(index - 1);
        if (event.key === "ArrowRight") go(index + 1);
      }}
    >
      <ol className="media-sequence__list">
        <li>
          <figure ref={figureRef} tabIndex={-1} className="media-frame">
            <div className="media-frame__image-wrap">
              {!failed ? (
                <img
                  className={handedness === "left" && sequence.mirrorSafe ? "is-mirrored" : undefined}
                  src={frame.src}
                  width={frame.width}
                  height={frame.height}
                  alt={frame.alt}
                  onError={() => setFailed(true)}
                />
              ) : (
                <div className="media-frame__fallback" role="img" aria-label="Image unavailable">
                  <ImageOff aria-hidden="true" />
                  <span>The demonstration image is unavailable. Follow the complete instruction below.</span>
                </div>
              )}
            </div>
            <figcaption>{frame.caption}</figcaption>
          </figure>
        </li>
      </ol>

      <div className="media-sequence__controls">
        <button type="button" className="icon-button" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous frame">
          <ChevronLeft aria-hidden="true" />
        </button>
        <span aria-live="polite">Frame {index + 1} of {sequence.frames.length}</span>
        <button type="button" className="icon-button" onClick={() => go(index + 1)} disabled={index === sequence.frames.length - 1} aria-label="Next frame">
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
