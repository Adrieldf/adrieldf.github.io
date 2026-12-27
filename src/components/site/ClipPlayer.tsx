"use client";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { Clip } from "@/content/site";
import { useReducedMotion } from "./hooks";

interface ClipPlayerProps {
  clip: Clip;
  title: string;
  /** Lets the 3D room use this same video as the picture on its TV. */
  videoRef?: RefObject<HTMLVideoElement | null>;
  /** Keep playing while the video is out of view, because the TV is showing it. */
  keepPlaying?: boolean;
}

/** A silent looping clip that only loads and plays in view, and can always be paused. */
export function ClipPlayer({ clip, title, videoRef, keepPlaying = false }: ClipPlayerProps) {
  const ownRef = useRef<HTMLVideoElement | null>(null);
  const reducedMotion = useReducedMotion();
  const [inView, setInView] = useState(false);
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const [playing, setPlaying] = useState(false);
  const { start = 0, end } = clip;

  const attach = useCallback(
    (element: HTMLVideoElement | null) => {
      ownRef.current = element;
      if (videoRef) videoRef.current = element;
    },
    [videoRef],
  );

  useEffect(() => {
    const video = ownRef.current;
    if (!video) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const wantsPlay = choice ? choice === "play" : !reducedMotion;
  const shouldPlay = wantsPlay && (inView || keepPlaying);

  useEffect(() => {
    const video = ownRef.current;
    if (!video) return;
    if (!shouldPlay) {
      video.pause();
      return;
    }
    if (video.currentTime < start) video.currentTime = start;
    // Autoplay can be refused (e.g. low power mode). The still and the play button remain.
    video.play().catch(() => undefined);
  }, [shouldPlay, start]);

  const rewind = (video: HTMLVideoElement) => {
    video.currentTime = start;
    video.play().catch(() => undefined);
  };

  return (
    <div className="clip">
      <video
        ref={attach}
        poster={clip.still}
        width={960}
        height={516}
        muted
        playsInline
        preload="none"
        aria-label={`${title}, silent gameplay clip`}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={(event) => {
          if (event.currentTarget.currentTime < start) event.currentTarget.currentTime = start;
        }}
        onTimeUpdate={(event) => {
          if (end !== undefined && event.currentTarget.currentTime >= end) rewind(event.currentTarget);
        }}
        onEnded={(event) => rewind(event.currentTarget)}
      >
        <source src={`${clip.src}.webm`} type="video/webm" />
        <source src={`${clip.src}.mp4`} type="video/mp4" />
      </video>
      <button
        type="button"
        className="clip-button"
        aria-label={`${playing ? "Pause" : "Play"} the ${title} clip`}
        onClick={() => setChoice(playing ? "pause" : "play")}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
          {playing ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M8 5l11 7-11 7z" />}
        </svg>
      </button>
    </div>
  );
}
