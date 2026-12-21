import { useEffect, useState } from "react";
import { FPS, MAX_CELLS } from "../constants";
import type { CellValue, AudioClip } from "../types";

const emptyCells = (): CellValue[] => Array(MAX_CELLS).fill(null);

export function useTimeline() {
  const [cells, setCells] = useState<CellValue[]>(emptyCells);
  const [clip, setClip] = useState<AudioClip | null>(null);
  const [seconds, setSecondsState] = useState(1);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);

  const cellCount = seconds * FPS;

  // Playback loop
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(
      () => setCurrent((c) => (c + 1) % cellCount),
      1000 / FPS,
    );
    return () => clearInterval(t);
  }, [playing, cellCount]);

  const setSeconds = (s: number) => {
    setSecondsState(s);
    setCurrent((c) => (c >= s * FPS ? 0 : c));
  };

  const placeFrame = (cellIndex: number, frameId: string) => {
    setCells((c) => c.map((v, i) => (i === cellIndex ? frameId : v)));
    setCurrent(cellIndex);
  };

  const placeClip = (soundId: string, startCell: number) =>
    setClip({ soundId, startCell });
  const moveClip = (startCell: number) =>
    setClip((c) => (c ? { ...c, startCell } : c));
  const removeClip = () => setClip(null);
  const removeClipIfSound = (soundId: string) =>
    setClip((c) => (c?.soundId === soundId ? null : c));

  const clearCell = (cellIndex: number) =>
    setCells((c) => c.map((v, i) => (i === cellIndex ? null : v)));

  const clearFrameFromCells = (frameId: string) =>
    setCells((c) => c.map((v) => (v === frameId ? null : v)));

  const duplicateCurrent = () => {
    const id = cells[current];
    if (!id) return; // nothing to duplicate

    for (let i = current + 1; i < cellCount; i++) {
      if (cells[i] === null) {
        placeFrame(i, id); // also moves the selection to cell i
        return;
      }
    }
  };

  const selectCell = (cellIndex: number) => {
    setPlaying(false);
    setCurrent(cellIndex);
  };

  const togglePlay = () => setPlaying((p) => !p);
  const stop = () => setPlaying(false);

  const reset = () => {
    setCells(emptyCells());
    setCurrent(0);
    setPlaying(false);
  };

  return {
    cells,
    seconds,
    cellCount,
    current,
    playing,
    setSeconds,
    placeFrame,
    clearCell,
    clearFrameFromCells,
    duplicateCurrent,
    selectCell,
    togglePlay,
    stop,
    reset,
    clip,
    placeClip,
    moveClip,
    removeClip,
    removeClipIfSound,
  };
}
