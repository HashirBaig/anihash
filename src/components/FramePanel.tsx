import type { Frame } from "../types";

type Props = {
  frames: Frame[];
  onImport: (files: File[]) => void;
  onRemove: (id: string) => void;
};

export default function FramePanel({ frames, onImport, onRemove }: Props) {
  return (
    <section className="panel">
      <h3>Frames</h3>

      <label className="btn">
        Import folder
        <input
          type="file"
          hidden
          multiple
          webkitdirectory=""
          onChange={(e) => {
            onImport(Array.from(e.target.files ?? []));
            e.target.value = "";
          }}
        />
      </label>

      <div className="frame-list">
        {frames.length === 0 && (
          <p className="muted">No frames imported yet.</p>
        )}

        {frames.map((f) => (
          <div
            key={f.id}
            className="frame"
            draggable
            onDragStart={(e) => e.dataTransfer.setData("text/frame-id", f.id)}
            title={f.name}
          >
            <img src={f.url} alt={f.name} />
            <span>{f.name}</span>

            <span>{f.name}</span>
            <button
              className="frame-remove"
              title="Remove frame"
              aria-label={`Remove ${f.name}`}
              onClick={() => onRemove(f.id)}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
