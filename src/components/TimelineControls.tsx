import { FPS, MAX_SECONDS } from "../constants";

type Props = {
  playing: boolean;
  onTogglePlay: () => void;
  name: string;
  onNameChange: (name: string) => void;
  exporting: boolean;
  onExport: () => void;
  seconds: number;
  onSecondsChange: (seconds: number) => void;
};

const OPTIONS = Array.from({ length: MAX_SECONDS }, (_, i) => i + 1);

export default function TimelineControls({
  playing,
  onTogglePlay,
  name,
  onNameChange,
  exporting,
  onExport,
  seconds,
  onSecondsChange,
}: Props) {
  return (
    <div className="controls">
      <button className="btn" onClick={onTogglePlay}>
        {playing ? "⏸ Pause" : "▶ Play"}
      </button>

      <input
        className="name"
        value={name}
        onChange={(e) => onNameChange(e.target.value)}
        placeholder="Animation name"
      />

      <button className="btn primary" onClick={onExport} disabled={exporting}>
        {exporting ? "Exporting…" : "Export MP4"}
      </button>

      <span className="muted">D: duplicate to next empty cell</span>

      <label className="secs">
        Length
        <select
          value={seconds}
          onChange={(e) => onSecondsChange(Number(e.target.value))}
        >
          {OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}s ({s * FPS} cells)
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
