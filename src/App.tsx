import { useState, useEffect } from "react";

import FramePanel from "./components/FramePanel";
import Screen from "./components/Screen";
import TimelineControls from "./components/TimelineControls";
import TimelineCells from "./components/TimelineCells";

import { useFrames } from "./hooks/useFrames";
import { useTimeline } from "./hooks/useTimeline";
import { exportMp4 } from "./utils/exportMp4";

import "./styles/app.css";

export default function App() {
  const { frames, frameById, importFrames, removeFrame } = useFrames();
  const timeline = useTimeline();
  const [name, setName] = useState("animation");
  const [exporting, setExporting] = useState(false);

  const visibleCells = timeline.cells.slice(0, timeline.cellCount);

  const handleImport = async (files: File[]) => {
    await importFrames(files);
    timeline.reset();
  };

  const handleRemoveFrame = (id: string) => {
    removeFrame(id);
    timeline.clearFrameFromCells(id);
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

  // UseEffect hook
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "d" || e.repeat) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      // don't hijack typing in the name field or the length select
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;

      timeline.duplicateCurrent();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [timeline]);

  return (
    <div className="app">
      <FramePanel
        frames={frames}
        onImport={handleImport}
        onRemove={handleRemoveFrame}
      />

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
