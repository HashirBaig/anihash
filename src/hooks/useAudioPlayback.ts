import { useCallback, useEffect, useRef } from "react";
import { FPS } from "../constants";
import type { AudioClip, Sound } from "../types";
import { getAudioContext } from "../utils/audio";

/**
 * Plays the sound clip in sync with the frame playhead.
 * Starts when playback starts, and restarts whenever the playhead loops to cell 0.
 */
export function useAudioPlayback(
  playing: boolean,
  current: number,
  clip: AudioClip | null,
  sound: Sound | null,
) {
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const currentRef = useRef(current);
  const playingRef = useRef(playing);

  useEffect(() => {
    currentRef.current = current;
    playingRef.current = playing;
  });

  const stop = useCallback(() => {
    try {
      sourceRef.current?.stop();
    } catch {
      // already ended
    }
    sourceRef.current = null;
  }, []);

  const start = useCallback(
    (fromCell: number) => {
      stop();
      if (!clip || !sound) return;

      const ctx = getAudioContext();
      void ctx.resume();

      const playhead = fromCell / FPS;
      const clipStart = clip.startCell / FPS;
      const src = ctx.createBufferSource();
      src.buffer = sound.buffer;
      src.connect(ctx.destination);

      if (playhead <= clipStart) {
        src.start(ctx.currentTime + (clipStart - playhead));
      } else {
        const offset = playhead - clipStart;
        if (offset >= sound.buffer.duration) return; // clip already finished
        src.start(0, offset);
      }
      sourceRef.current = src;
    },
    [clip, sound, stop],
  );

  // Play / pause (and restart if the clip or sound changes mid-playback)
  useEffect(() => {
    if (!playing) return;
    start(currentRef.current);
    return stop;
  }, [playing, start, stop]);

  // Playhead looped back to the beginning
  useEffect(() => {
    if (playingRef.current && current === 0) start(0);
  }, [current, start]);
}
