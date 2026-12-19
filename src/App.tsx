import { useState } from "react";
import FramePanel from "./components/FramePanel";
import Screen from "./components/Screen";
import TimelineControls from "./components/TimelineControls";
import TimelineCells from "./components/TimelineCells";
import { useFrames } from "./hooks/useFrames";
import { useTimeline } from "./hooks/useTimeline";
import { exportMp4 } from "./utils/exportMp4";
import "./styles/app.css";

export default function App() {
  const { frames, frameById, importFrames } = useFrames();
  const timeline = useTimeline();
  const [name, setName] = useState("animation");
  const [exporting, setExporting] = useState(false);

  const visibleCells = timeline.cells.slice(0, timeline.cellCount);

  const handleImport = async (files: File[]) => {
    await importFrames(files);
    timeline.reset();
  };

  const handleExport = async () => {
    timeline.stop();
    setExporting(true);
    try {
      await exportMp4(visibleCells.map(frameById), name);
    } catch (err) {
      alert(`Export failed: ${(err as Error).message}`);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="app">
      <FramePanel frames={frames} onImport={handleImport} />

      <main className="main">
        <Screen
          frame={frameById(timeline.cells[timeline.current])}
          cellNumber={timeline.current + 1}
        />

        <section className="timeline">
          <TimelineControls
            playing={timeline.playing}
            onTogglePlay={timeline.togglePlay}
            name={name}
            onNameChange={setName}
            exporting={exporting}
            onExport={handleExport}
            seconds={timeline.seconds}
            onSecondsChange={timeline.setSeconds}
          />
          <TimelineCells
            cells={visibleCells}
            current={timeline.current}
            frameById={frameById}
            onSelect={timeline.selectCell}
            onClear={timeline.clearCell}
            onDropFrame={timeline.placeFrame}
          />
        </section>
      </main>
    </div>
  );
}
