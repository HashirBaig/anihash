import { useState } from "react";
import { FPS } from "../constants";
import type { CellValue, Frame } from "../types";

type Props = {
  cells: CellValue[]; // already sliced to the visible cell count
  current: number;
  frameById: (id: string | null) => Frame | null;
  onSelect: (index: number) => void;
  onClear: (index: number) => void;
  onDropFrame: (index: number, frameId: string) => void;
  onAdd: () => void;
};

export default function TimelineCells({
  cells,
  current,
  frameById,
  onSelect,
  onClear,
  onDropFrame,
  onAdd,
}: Props) {
  const [dragOver, setDragOver] = useState<number | null>(null);

  return (
    <div className="cells">
      {cells.map((id, i) => {
        const f = frameById(id);
        return (
          <div
            key={i}
            className={`cell ${i === current ? "active" : ""} ${dragOver === i ? "over" : ""} ${i % FPS === 0 ? "sec" : ""}`}
            onClick={() => onSelect(i)}
            onDoubleClick={() => onClear(i)}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(i);
            }}
            onDragLeave={() => setDragOver(null)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(null);
              const frameId = e.dataTransfer.getData("text/frame-id");
              if (frameId) onDropFrame(i, frameId);
            }}
            title="Double-click to clear"
          >
            <small>{i + 1}</small>
            {f && <img src={f.url} alt="" />}
          </div>
        );
      })}

      <button
        className="cell-add"
        onClick={onAdd}
        title="Add a cell"
        aria-label="Add a cell"
      >
        +
      </button>
    </div>
  );
}
