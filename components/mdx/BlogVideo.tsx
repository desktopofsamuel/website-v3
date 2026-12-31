"use client";

import { useRef, type VideoHTMLAttributes } from "react";
import { useAutoplayVideo } from "@/lib/use-autoplay-video";

function numericDimension(value: unknown) {
  const number = typeof value === "number" ? value : Number.parseFloat(String(value ?? ""));
  return Number.isFinite(number) && number > 0 ? Math.round(number) : undefined;
}

type BlogVideoProps = VideoHTMLAttributes<HTMLVideoElement> & {
  alt?: string;
};

export default function BlogVideo({
  alt,
  width,
  height,
  autoPlay,
  muted,
  style,
  "aria-label": ariaLabel,
  ...props
}: BlogVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const intrinsicWidth = numericDimension(width);
  const intrinsicHeight = numericDimension(height);
  const shouldAutoplay = Boolean(autoPlay);

  useAutoplayVideo(videoRef, shouldAutoplay);

  return (
    <video
      {...props}
      ref={videoRef}
      width={intrinsicWidth}
      height={intrinsicHeight}
      autoPlay={shouldAutoplay}
      muted={muted ?? shouldAutoplay}
      playsInline
      aria-label={ariaLabel || alt}
      style={{
        width: "100%",
        height: "auto",
        aspectRatio:
          intrinsicWidth && intrinsicHeight
            ? `${intrinsicWidth} / ${intrinsicHeight}`
            : undefined,
        ...style,
      }}
    />
  );
}
