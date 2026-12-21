import { useEffect, useState } from "react";
import { FPS } from "../constants";
import type { CellValue, AudioClip } from "../types";

const emptyCells = (n = FPS): CellValue[] => Array(n).fill(null);

export function useTimeline() {
  const [clip, setClip] = useState<AudioClip | null>(null);
  const [cells, setCells] = useState<CellValue[]>(() => emptyCells());
  const [cellCount, setCellCount] = useState(FPS);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Playback loop
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(
      () => setCurrent((c) => (c + 1) % cellCount),
      1000 / FPS,
    );
    return () => clearInterval(t);
  }, [playing, cellCount]);

  // keep the cells array at least n long
  const growTo = (n: number) =>
    setCells((c) => (c.length >= n ? c : [...c, ...emptyCells(n - c.length)]));

  // dropdown presets: 1s / 2s / 3s
  const setSeconds = (s: number) => {
    const n = s * FPS;
    growTo(n);
    setCellCount(n);
    setCurrent((c) => (c >= n ? 0 : c));
  };

  // "+" button
  const addCell = () => {
    growTo(cellCount + 1);
    setCellCount(cellCount + 1);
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
    setCells(emptyCells(cellCount));
    setCurrent(0);
    setPlaying(false);
  };

  return {
    cells,
    addCell,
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
