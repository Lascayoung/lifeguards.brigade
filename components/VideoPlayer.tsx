TSX'use client';

import { useEffect, useRef, useState } from 'react';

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
      // @ts-ignore
      else if (video.webkitRequestFullscreen) video.webkitRequestFullscreen();
      // Try to lock landscape on mobile
      try {
        // @ts-expect-error - orientation.lock is not in all TS libs
        if (screen.orientation && typeof screen.orientation.lock === 'function') {
          await screen.orientation.lock('landscape');
        }
      } catch {}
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
    // @ts-ignore
    if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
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
        {!playing && !completed && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 pointer-events-none">
            <div className="bg-blue-600 hover:bg-blue-500 text-white rounded-full w-20 h-20 flex items-center justify-center text-4xl">
              ▶
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
