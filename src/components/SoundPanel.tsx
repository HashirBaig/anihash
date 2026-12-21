import type { Sound } from "../types";

type Props = {
  sounds: Sound[];
  onImport: (files: File[]) => void;
  onRemove: (id: string) => void;
};

export default function SoundPanel({ sounds, onImport, onRemove }: Props) {
  return (
    <section className="panel-section sounds">
      <h3>Sounds</h3>
      <label className="btn">
        Import sound
        <input
          type="file"
          hidden
          multiple
          accept="audio/*,.mp3,.wav,.ogg,.m4a"
          onChange={(e) => {
            onImport(Array.from(e.target.files ?? []));
            e.target.value = "";
          }}
        />
      </label>
      <div className="frame-list">
        {sounds.length === 0 && (
          <p className="muted">No sounds imported yet.</p>
        )}
        {sounds.map((s) => (
          <div
            key={s.id}
            className="frame sound"
            draggable
            onDragStart={(e) => e.dataTransfer.setData("text/sound-id", s.id)}
            title={`${s.name} (${s.buffer.duration.toFixed(1)}s)`}
          >
            <span className="sound-icon">♪</span>
            <span>{s.name}</span>
            <small className="muted">{s.buffer.duration.toFixed(1)}s</small>
            <button
              className="frame-remove"
              title="Remove sound"
              aria-label={`Remove ${s.name}`}
              onClick={() => onRemove(s.id)}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      <p className="muted">
        Drag a sound onto the sound layer under the timeline.
      </p>
    </section>
  );
}
