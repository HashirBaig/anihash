import { FPS, PRESET_SECONDS } from "../constants";

type Props = {
  playing: boolean;
  onTogglePlay: () => void;
  name: string;
  onNameChange: (name: string) => void;
  exporting: boolean;
  onExport: () => void;
  cellCount: number;
  onSecondsChange: (seconds: number) => void;
};

export default function TimelineControls({
  playing,
  onTogglePlay,
  name,
  onNameChange,
  exporting,
  onExport,
  cellCount,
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
        {(() => {
          const preset =
            cellCount % FPS === 0 && PRESET_SECONDS.includes(cellCount / FPS)
              ? cellCount / FPS
              : null;
          return (
            <label className="secs">
              Length
              <select
                value={preset ?? "custom"}
                onChange={(e) => {
                  if (e.target.value !== "custom")
                    onSecondsChange(Number(e.target.value));
                }}
              >
                {PRESET_SECONDS.map((s) => (
                  <option key={s} value={s}>
                    {s}s ({s * FPS} cells)
                  </option>
                ))}
                {preset === null && (
                  <option value="custom">Custom ({cellCount} cells)</option>
                )}
              </select>
            </label>
          );
        })()}
      </label>
    </div>
  );
}
