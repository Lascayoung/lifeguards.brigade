TSX'use client';

import { useRef, useState } from 'react';

interface VideoPlayerProps {
  videoSrc: string;
  title: string;
  onComplete: () => void;
  onProgress: (percent: number) => void;
}

export default function VideoPlayer({ videoSrc, title, onComplete, onProgress }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [completed, setCompleted] = useState(false);

  const enterFullscreen = async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (video.requestFullscreen) await video.requestFullscreen();
    } catch (e) {
      console.log('Fullscreen not available');
    }
  };

  const handlePlay = async () => {
    setPlaying(true);
    await enterFullscreen();
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    const percent = (video.currentTime / video.duration) * 100;
    onProgress(Math.min(100, Math.round(percent)));
  };

  const handleEnded = () => {
    setCompleted(true);
    setPlaying(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    onComplete();
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <h1 className="text-2xl md:text-3xl font-bold text-white mb-4 text-center">
        {title}
      </h1>
      <div className="relative bg-black rounded-xl overflow-hidden shadow-2xl">
        <video
          ref={videoRef}
          src={videoSrc}
          className="w-full aspect-video"
          controls={!playing}
          onPlay={handlePlay}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
          playsInline
        />
      </div>
    </div>
  );
}
