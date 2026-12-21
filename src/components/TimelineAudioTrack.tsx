import { useState } from "react";
import { CELL_GAP, CELL_WIDTH, FPS } from "../constants";
import type { AudioClip, Sound } from "../types";

const STEP = CELL_WIDTH + CELL_GAP;

type Props = {
  cellCount: number;
  clip: AudioClip | null;
  sound: Sound | null;
  onDropSound: (startCell: number, soundId: string) => void;
  onMoveClip: (startCell: number) => void;
  onRemoveClip: () => void;
};

export default function TimelineAudioTrack({
  cellCount,
  clip,
  sound,
  onDropSound,
  onMoveClip,
  onRemoveClip,
}: Props) {
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  const indexFromEvent = (e: React.DragEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.floor((e.clientX - rect.left) / STEP);
    return Math.max(0, Math.min(cellCount - 1, i));
  };

  const showClip = clip && sound && clip.startCell < cellCount;
  const span = sound ? Math.ceil(sound.buffer.duration * FPS) : 0;

  return (
    <div
      className="audio-row"
      onDragOver={(e) => {
        e.preventDefault();
        setDropIndex(indexFromEvent(e));
      }}
      onDragLeave={() => setDropIndex(null)}
      onDrop={(e) => {
        e.preventDefault();
        const i = indexFromEvent(e);
        setDropIndex(null);
        const soundId = e.dataTransfer.getData("text/sound-id");
        if (soundId) onDropSound(i, soundId);
        else if (e.dataTransfer.types.includes("text/audio-clip"))
          onMoveClip(i);
      }}
    >
      {Array.from({ length: cellCount }, (_, i) => (
        <div
          key={i}
          className={`cell audio ${i % FPS === 0 ? "sec" : ""} ${dropIndex === i ? "over" : ""}`}
        />
      ))}

      {showClip && (
        <div
          className="audio-clip"
          draggable
          onDragStart={(e) => e.dataTransfer.setData("text/audio-clip", "1")}
          style={{
            left: clip.startCell * STEP,
            width: Math.min(span, cellCount - clip.startCell) * STEP - CELL_GAP,
          }}
          title={`${sound.name} — drag to move`}
        >
          <span>♪ {sound.name}</span>
          <button
            aria-label="Remove sound from timeline"
            onClick={onRemoveClip}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
