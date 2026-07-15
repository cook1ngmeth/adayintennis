import { ArrowRight, ImageOff, MoveHorizontal, RotateCcw, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import type { Handedness, MediaSequence as MediaSequenceType, MotionCueAnchor, MotionCueIcon } from "../types";

interface Props {
  sequence: MediaSequenceType;
  handedness: Handedness;
}

const motionIcons: Record<MotionCueIcon, LucideIcon> = {
  directional: ArrowRight,
  rotation: RotateCcw,
  separation: MoveHorizontal,
};

const mirroredAnchor: Record<MotionCueAnchor, MotionCueAnchor> = {
  "top-left": "top-right",
  "top-right": "top-left",
  "center-left": "center-right",
  "center-right": "center-left",
  "bottom-left": "bottom-right",
  "bottom-right": "bottom-left",
};

export function MediaSequence({ sequence, handedness }: Props) {
  const [failedFrames, setFailedFrames] = useState<[boolean, boolean]>([false, false]);
  const mirrorImages = handedness === "left" && sequence.mirrorSafe;
  const mirrorMotion = handedness === "left" && sequence.motion.mirrorWithHandedness;
  const motionAnchor = mirrorMotion ? mirroredAnchor[sequence.motion.anchor] : sequence.motion.anchor;
  const MotionIcon = motionIcons[sequence.motion.icon];

  useEffect(() => {
    setFailedFrames([false, false]);
  }, [sequence.id]);

  const markFailed = (index: 0 | 1) => {
    setFailedFrames((current) => index === 0 ? [true, current[1]] : [current[0], true]);
  };

  return (
    <section className="media-sequence" aria-label="Two-frame instructional movement">
      <ol className="media-sequence__list">
        {sequence.frames.map((frame, index) => {
          const frameIndex = index as 0 | 1;
          const failed = failedFrames[frameIndex];

          return (
            <li key={frame.id}>
              <figure className={`media-frame${frameIndex === 1 ? " media-frame--motion" : ""}`}>
                <div className="media-frame__image-wrap">
                  {!failed ? (
                    <img
                      className={mirrorImages ? "is-mirrored" : undefined}
                      src={frame.src}
                      width={frame.width}
                      height={frame.height}
                      alt={frame.alt}
                      onError={() => markFailed(frameIndex)}
                    />
                  ) : (
                    <div
                      className="media-frame__fallback"
                      role="img"
                      aria-label={`Frame ${frameIndex + 1} image unavailable`}
                    >
                      <ImageOff aria-hidden="true" />
                      <span>Image unavailable. Follow the complete instruction below.</span>
                    </div>
                  )}

                  {frameIndex === 1 && !failed && (
                    <div
                      className="media-frame__motion"
                      data-anchor={motionAnchor}
                      data-mirrored={mirrorMotion ? "true" : "false"}
                      data-rotation={sequence.motion.rotation}
                      role="img"
                      aria-label={sequence.motion.label}
                    >
                      <MotionIcon
                        className="media-frame__motion-icon"
                        aria-hidden="true"
                        style={{
                          transform: `${mirrorMotion ? "scaleX(-1) " : ""}rotate(${sequence.motion.rotation}deg)`,
                        }}
                      />
                    </div>
                  )}
                </div>
                <figcaption className="sr-only">{frame.caption}</figcaption>
              </figure>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
